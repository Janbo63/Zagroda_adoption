/**
 * POST /api/booking/intent
 *
 * Revised flow — Zoho + Beds25 records are created ONLY after payment:
 *   1. Validate occupancy, dates, authoritative Beds25 availability & price, and optional voucher
 *   2. Generate a local booking reference (ZAP-XXXXXX)
 *   3. Create or find Stripe Customer
 *   4. Create PaymentIntent with server-computed amounts in metadata
 *   5. Return clientSecret, bookingRef, and authoritative pricing to client
 */

import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import crypto from 'crypto';
import { SUPPORTED_CURRENCIES, STRIPE_CURRENCY, toStripeAmount, type Currency } from '@/lib/currency';
import { getAvailability } from '@/lib/beds25';
import { validateVoucherCode } from '@/lib/voucher-server';
import { computeBookingPricing } from '@/lib/booking-pricing';
import { emailService } from '@/lib/email-service';
import { logToStef } from '@/lib/stef-logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-01-28.clover' as any });
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Generate a human-friendly booking reference: ZAP-XXXXXX */
function generateBookingRef(): string {
    const hex = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 hex chars
    return `ZAP-${hex}`;
}

export async function POST(req: Request) {
    let reqBody: any = {};
    try {
        reqBody = await req.json();
        const {
            roomId,
            checkIn,
            checkOut,
            adults,
            children,
            guestName,
            guestEmail,
            guestPhone,
            specialRequests,
            nipNumber,
            voucherCode,
            locale = 'pl',
            currency: rawCurrency = 'PLN',
        } = reqBody;

        // Basic validation (ignore client-supplied financial fields)
        if (!roomId || !checkIn || !checkOut || !guestEmail || !guestName) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }
        if (
            typeof checkIn !== 'string' ||
            typeof checkOut !== 'string' ||
            !ISO_DATE_RE.test(checkIn) ||
            !ISO_DATE_RE.test(checkOut) ||
            new Date(checkOut) <= new Date(checkIn)
        ) {
            return NextResponse.json({ error: 'Invalid check-in or check-out dates' }, { status: 400 });
        }

        // Enforce strict room occupancy: at least 1 adult, maximum 3 guests total per room
        const numAdults = Number(adults);
        const childrenList = Array.isArray(children) ? children : [];
        if (!Number.isFinite(numAdults) || numAdults < 1) {
            return NextResponse.json({ error: 'At least 1 adult is required per room' }, { status: 400 });
        }
        if (numAdults + childrenList.length > 3) {
            return NextResponse.json({ error: 'Maximum 3 guests (adults + children) allowed per room' }, { status: 400 });
        }

        // Validate currency
        const currency: Currency = (SUPPORTED_CURRENCIES as readonly string[]).includes(rawCurrency)
            ? (rawCurrency as Currency)
            : 'PLN';

        // ── Authoritative availability & PLN pricing lookup ───────────────────────
        const availability = await getAvailability(checkIn, checkOut);
        const matchedRoom = availability?.availableRooms?.find((r) => String(r.id) === String(roomId));
        if (!matchedRoom || !matchedRoom.pricing || !Number.isFinite(matchedRoom.pricing.totalPrice) || matchedRoom.pricing.totalPrice <= 0) {
            return NextResponse.json(
                { error: 'Selected room is no longer available for these dates' },
                { status: 409 }
            );
        }

        // ── Optional server-side voucher validation ───────────────────────────────
        let validatedVoucher: { discountType: 'PERCENT' | 'FIXED'; discountValue: number } | null = null;
        let canonicalVoucherCode = '';
        if (typeof voucherCode === 'string' && voucherCode.trim().length > 0) {
            const voucherRes = await validateVoucherCode(voucherCode);
            if (!voucherRes.valid) {
                return NextResponse.json(
                    { error: voucherRes.error || 'Invalid voucher code' },
                    { status: 400 }
                );
            }
            validatedVoucher = {
                discountType: voucherRes.discountType || 'FIXED',
                discountValue: Number(voucherRes.discountValue) || 0,
            };
            canonicalVoucherCode = voucherRes.code || voucherCode.trim();
        }

        const pricing = computeBookingPricing({
            plnTotal: matchedRoom.pricing.totalPrice,
            currency,
            voucher: validatedVoucher,
        });

        if (pricing.depositAmount < 1) {
            return NextResponse.json({ error: 'Deposit amount must be positive' }, { status: 400 });
        }

        const authoritativeNights = matchedRoom.pricing.nights || availability.nights;
        const authoritativeRoomName = matchedRoom.name;

        // ── Step 1: Generate booking reference locally ────────────────────────────
        const bookingRef = generateBookingRef();

        // ── Step 2: Create or retrieve Stripe customer ────────────────────────────
        let customerId: string;
        const existing = await stripe.customers.list({ email: guestEmail, limit: 1 });
        if (existing.data.length > 0) {
            customerId = existing.data[0].id;
        } else {
            const customer = await stripe.customers.create({
                email: guestEmail,
                name: guestName,
                phone: guestPhone,
                metadata: { locale, bookingRef },
            });
            customerId = customer.id;
        }

        // ── Step 3: Create PaymentIntent ──────────────────────────────────────────
        const paymentIntent = await stripe.paymentIntents.create({
            amount: toStripeAmount(pricing.depositAmount, currency),
            currency: STRIPE_CURRENCY[currency],
            customer: customerId,
            setup_future_usage: 'off_session', // saves card for T-3 balance charge
            description: `Deposit: ${authoritativeRoomName} ${checkIn}–${checkOut} [${bookingRef}]`,
            metadata: {
                type: 'booking_deposit',
                bookingRef,
                roomId: String(matchedRoom.id),
                roomName: authoritativeRoomName,
                checkIn,
                checkOut,
                nights: String(authoritativeNights),
                depositAmount: String(pricing.depositAmount),
                balanceAmount: String(pricing.balanceAmount),
                totalAmount: String(pricing.totalAmount),
                adults: String(numAdults),
                childrenJson: JSON.stringify(childrenList),
                guestName,
                guestEmail,
                guestPhone: guestPhone ?? '',
                specialRequests: specialRequests ?? '',
                nipNumber: nipNumber ?? '',
                voucherCode: canonicalVoucherCode,
                voucherAmount: String(pricing.voucherAmount),
                locale,
                currency,
                originalPLNTotal: String(pricing.originalPLNTotal),
            },
        });

        try {
            await emailService.sendPurchaseAttemptToAdmin({
                flow: 'booking',
                stage: 'attempt_started',
                amountDisplay: `${pricing.depositAmount} ${currency} deposit / ${pricing.totalAmount} ${currency} total`,
                customerName: guestName,
                customerEmail: guestEmail,
                customerPhone: guestPhone || undefined,
                reference: bookingRef,
                summary: `Stay booking attempt: ${authoritativeRoomName} (${checkIn} -> ${checkOut}, ${authoritativeNights}n)`,
                details: {
                    Room: authoritativeRoomName,
                    Dates: `${checkIn} -> ${checkOut} (${authoritativeNights} nights)`,
                    Guests: `${numAdults} adults, ${childrenList.length} children`,
                    Voucher: canonicalVoucherCode || 'none',
                    Locale: locale,
                },
                stripeId: paymentIntent.id,
            });
        } catch (notifyErr) {
            console.error('[/api/booking/intent] Attempt Alert Error:', notifyErr);
            void logToStef('critical', 'Failed to send booking attempt alert', {
                bookingRef,
                guestEmail,
                error: notifyErr instanceof Error ? notifyErr.message : String(notifyErr),
            });
        }

        return NextResponse.json({
            clientSecret: paymentIntent.client_secret,
            bookingRef,
            pricing,
        });

    } catch (err: any) {
        console.error('[/api/booking/intent] Error:', err);
        void emailService.sendPurchaseAttemptToAdmin({
            flow: 'booking',
            stage: 'attempt_error',
            amountDisplay: String(reqBody?.currency || 'PLN'),
            customerName: reqBody?.guestName || undefined,
            customerEmail: reqBody?.guestEmail || undefined,
            customerPhone: reqBody?.guestPhone || undefined,
            summary: `Stay booking initialization failed (${reqBody?.checkIn || '?'} -> ${reqBody?.checkOut || '?'})`,
            details: {
                RoomId: reqBody?.roomId,
                Dates: `${reqBody?.checkIn || '?'} -> ${reqBody?.checkOut || '?'}`,
                Locale: reqBody?.locale || 'pl',
            },
            errorMessage: err?.message || String(err),
        });
        void logToStef('critical', 'Booking intent initialization failed', {
            guestEmail: reqBody?.guestEmail,
            roomId: reqBody?.roomId,
            error: err?.message || String(err),
        });
        return NextResponse.json(
            { error: err.message || 'Failed to prepare payment' },
            { status: 500 }
        );
    }
}
