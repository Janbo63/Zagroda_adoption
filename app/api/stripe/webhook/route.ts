import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { headers } from 'next/headers';
import { zoho } from '@/lib/zoho';
import { voucherGenerator } from '@/lib/voucher-generator';
import { certificateGenerator } from '@/lib/certificate-generator';
import { emailService, getAdminRecipients } from '@/lib/email-service';
import { createBeds25Booking } from '@/lib/beds25';
import { convertToPLN, SUPPORTED_CURRENCIES, type Currency } from '@/lib/currency';
import { logToStef } from '@/lib/stef-logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2026-01-28.clover' as any,
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: Request) {
    const body = await req.text();
    const sig = headers().get('stripe-signature') as string;

    let event: Stripe.Event;

    try {
        if (!webhookSecret) {
            console.error('Missing STRIPE_WEBHOOK_SECRET');
            return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
        }
        event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    } catch (err: any) {
        console.error(`Webhook Error: ${err.message}`);
        return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object as Stripe.Checkout.Session;

            // ── Adoptions ────────────────────────────────────────────────────
            if (session.metadata?.alpaca) {
                const customerEmail = session.customer_details?.email || '';
                const customerName = session.customer_details?.name || '';
                const nameParts = customerName.split(' ');
                const firstName = nameParts[0] || '';
                const lastName = nameParts.slice(1).join(' ') || '';
                const phone = session.customer_details?.phone || undefined;
                const adoptionLocale: 'en' | 'pl' = session.metadata?.locale === 'pl' ? 'pl' : 'en';

                let zohoRecordId = '';
                try {
                    const contactId = await zoho.createOrFindContact({
                        email: customerEmail || 'unknown@stripe.com',
                        firstName,
                        lastName,
                        phone,
                    });

                    const adoption = await zoho.findAdoptionBySessionId(session.id);
                    if (adoption) {
                        zohoRecordId = adoption.id;
                        await zoho.updateRecord('Adoptions', adoption.id, {
                            Status: 'Paid',
                            Email: customerEmail,
                            ...(contactId ? { Client: contactId } : {}),
                        });
                    } else {
                        const createResult = await zoho.syncAdoption({
                            email: customerEmail || 'unknown@stripe.com',
                            alpaca: session.metadata.alpaca,
                            tier: session.metadata.tier,
                            amount: session.amount_total || 0,
                            status: 'Paid',
                            stripeSessionId: session.id,
                            firstName,
                            lastName,
                            phone,
                        });
                        zohoRecordId = createResult.data?.[0]?.details?.id;
                    }
                } catch (zohoErr: any) {
                    console.error('Zoho Adoption Update Error:', zohoErr);
                    void logToStef('critical', 'Zoho Adoption sync failed in webhook', {
                        sessionId: session.id,
                        alpaca: session.metadata.alpaca,
                        customerEmail,
                        error: zohoErr?.message || String(zohoErr),
                    });
                }

                // Generate certificate (independent of Zoho success so customer + admin still get PDF)
                let certFilePath = '';
                try {
                    const { filePath, publicUrl } = await certificateGenerator.generateCertificate({
                        adoptionId: session.id.slice(-8),
                        adopterName: customerName || 'Valued Adopter',
                        alpacaName: session.metadata.alpaca,
                        adoptionDate: new Date().toISOString().split('T')[0],
                        tier: (session.metadata.tier?.toLowerCase() as any) || 'bronze',
                        locale: adoptionLocale,
                    });
                    certFilePath = filePath;
                    if (zohoRecordId) {
                        try {
                            const fs = await import('fs');
                            const pdfBuffer = fs.readFileSync(filePath);
                            await zoho.uploadCertificateAttachment(zohoRecordId, pdfBuffer, `Adoption_${session.metadata.alpaca}.pdf`);
                            await zoho.updateAdoptionCertificate(zohoRecordId, publicUrl, new Date().toISOString().split('T')[0]);
                        } catch (uploadErr: any) {
                            console.error('Zoho Certificate Upload Error:', uploadErr);
                            void logToStef('error', 'Failed uploading adoption PDF to Zoho CRM', {
                                sessionId: session.id,
                                zohoRecordId,
                                error: uploadErr?.message || String(uploadErr),
                            });
                        }
                    }
                } catch (certErr: any) {
                    console.error('Certificate Automation Error:', certErr);
                    void logToStef('critical', 'Adoption Certificate PDF generation failed in webhook', {
                        sessionId: session.id,
                        alpaca: session.metadata.alpaca,
                        customerEmail,
                        error: certErr?.message || String(certErr),
                    });
                }

                // Email certificate to the customer
                if (customerEmail && certFilePath) {
                    try {
                        await emailService.sendCertificate({
                            email: customerEmail,
                            adopterName: customerName || 'Valued Adopter',
                            alpacaName: session.metadata.alpaca,
                            pdfPath: certFilePath,
                            locale: adoptionLocale,
                        });
                    } catch (emailErr: any) {
                        console.error('Certificate Email Error:', emailErr);
                        void logToStef('critical', 'Failed emailing adoption certificate to customer', {
                            sessionId: session.id,
                            customerEmail,
                            error: emailErr?.message || String(emailErr),
                        });
                    }
                }

                // ALWAYS notify admin (jan@futuresolutionsjf.com & fura.dorota@wp.pl) even if Zoho/PDF failed
                try {
                    await emailService.sendAdoptionToAdmin({
                        adminEmail: getAdminRecipients(),
                        adopterName: customerName || 'Unknown',
                        adopterEmail: customerEmail || 'unknown@stripe.com',
                        alpacaName: session.metadata.alpaca,
                        tier: session.metadata.tier || 'bronze',
                        amount: session.amount_total || 0,
                        pdfPath: certFilePath || undefined,
                    });
                } catch (adminEmailErr: any) {
                    console.error('Admin Adoption Notification Error:', adminEmailErr);
                    void logToStef('critical', 'Failed emailing adoption admin alert', {
                        sessionId: session.id,
                        error: adminEmailErr?.message || String(adminEmailErr),
                    });
                }
            }

            // ── Vouchers ─────────────────────────────────────────────────────
            if (session.metadata?.voucherCode) {
                const buyerEmail = (session.customer_details?.email || session.metadata?.buyerEmail || '').trim();
                const recipientEmail = (session.metadata?.recipientEmail || '').trim();
                const voucherLocale = session.metadata?.locale || 'pl';
                const customerName = session.customer_details?.name || '';
                const expiryDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

                try {
                    const nameParts = customerName.split(' ');
                    await zoho.syncVoucher({
                        code: session.metadata.voucherCode,
                        amount: session.amount_total || 0,
                        currency: session.currency?.toUpperCase() || 'PLN',
                        status: 'Active',
                        buyerEmail: buyerEmail || 'pending@stripe.com',
                        buyerFirstName: nameParts[0] || '',
                        buyerLastName: nameParts.slice(1).join(' ') || '',
                        recipientName: session.metadata.recipientName,
                        expirationDate: expiryDate,
                        phone: session.customer_details?.phone || undefined,
                    });
                } catch (zohoErr: any) {
                    console.error('Zoho Voucher Sync Error:', zohoErr);
                    void logToStef('critical', 'Zoho Voucher sync failed in webhook', {
                        sessionId: session.id,
                        voucherCode: session.metadata.voucherCode,
                        error: zohoErr?.message || String(zohoErr),
                    });
                }

                let voucherPdfPath: string | undefined;
                try {
                    const { filePath } = await voucherGenerator.generateVoucher({
                        code: session.metadata.voucherCode,
                        amount: session.amount_total || 0,
                        currency: (session.currency?.toUpperCase() || 'PLN') as 'EUR' | 'PLN',
                        buyerName: customerName || 'Unknown Buyer',
                        recipientName: session.metadata.recipientName,
                        personalMessage: session.metadata.personalMessage,
                        expiryDate,
                    });
                    voucherPdfPath = filePath;
                } catch (pdfErr: any) {
                    console.error('Voucher PDF Generation Error:', pdfErr);
                    void logToStef('critical', 'Voucher PDF generation failed in webhook', {
                        sessionId: session.id,
                        voucherCode: session.metadata.voucherCode,
                        error: pdfErr?.message || String(pdfErr),
                    });
                }

                let customerEmailSent = false;
                const targetEmail = recipientEmail || buyerEmail;
                const ccEmail = recipientEmail && buyerEmail && recipientEmail.toLowerCase() !== buyerEmail.toLowerCase()
                    ? buyerEmail
                    : undefined;

                if (targetEmail && voucherPdfPath) {
                    try {
                        customerEmailSent = await emailService.sendVoucherToCustomer({
                            toEmail: targetEmail,
                            ccEmail,
                            voucherCode: session.metadata.voucherCode,
                            amount: session.amount_total || 0,
                            currency: (session.currency?.toUpperCase() || 'PLN') as 'EUR' | 'PLN',
                            buyerName: customerName || 'Zagroda Guest',
                            recipientName: session.metadata.recipientName || undefined,
                            personalMessage: session.metadata.personalMessage || undefined,
                            expiryDate,
                            pdfPath: voucherPdfPath,
                            locale: voucherLocale,
                        });
                    } catch (custErr: any) {
                        console.error('Customer Voucher Email Error:', custErr);
                        void logToStef('critical', 'Failed emailing voucher to customer', {
                            sessionId: session.id,
                            voucherCode: session.metadata.voucherCode,
                            targetEmail,
                            error: custErr?.message || String(custErr),
                        });
                    }
                }

                // ALWAYS notify admin even if PDF generation or customer email failed
                try {
                    await emailService.sendVoucherToAdmin({
                        adminEmail: getAdminRecipients(),
                        voucherCode: session.metadata.voucherCode,
                        amount: session.amount_total || 0,
                        currency: session.currency?.toUpperCase() || 'PLN',
                        buyerName: customerName || 'Unknown Buyer',
                        buyerEmail: buyerEmail || 'pending@stripe.com',
                        recipientEmail: recipientEmail || undefined,
                        customerEmailSent,
                        pdfPath: voucherPdfPath,
                    });
                } catch (adminErr: any) {
                    console.error('Voucher Admin Email Error:', adminErr);
                    void logToStef('critical', 'Failed emailing voucher admin alert', {
                        sessionId: session.id,
                        voucherCode: session.metadata.voucherCode,
                        error: adminErr?.message || String(adminErr),
                    });
                }
            }
            break;
        }

        // ─── Booking Deposit Confirmed ────────────────────────────────────────
        // Zoho + Beds25 records are created HERE — only after real payment.
        // All booking data is stored in the PaymentIntent metadata.
        // Internal accounting in Zoho & Beds25 is strictly in PLN.
        case 'payment_intent.succeeded': {
            const intent = event.data.object as Stripe.PaymentIntent;
            if (intent.metadata?.type !== 'booking_deposit') break;

            if (!intent.amount || intent.amount <= 0 || intent.amount_received < intent.amount) {
                console.error('[Booking] CRITICAL: Rejecting underpaid or zero-amount PaymentIntent', {
                    id: intent.id,
                    amount: intent.amount,
                    amount_received: intent.amount_received,
                });
                return NextResponse.json({ received: true, ignored: 'underpaid_intent' });
            }

            const meta = intent.metadata;
            const { bookingRef } = meta;

            if (!bookingRef) {
                console.error('[Booking] CRITICAL: payment_intent.succeeded missing bookingRef', meta);
                break;
            }

            const children = JSON.parse(meta.childrenJson || '[]');
            const rawCurrency = meta.currency || 'PLN';
            const bookingCurrency: Currency = (SUPPORTED_CURRENCIES as readonly string[]).includes(rawCurrency)
                ? (rawCurrency as Currency)
                : 'PLN';

            // Always normalise Zoho & Beds25 financial fields to PLN
            const rawTotalDisplay = Number(meta.totalAmount || 0);
            const rawDepositDisplay = Number(meta.depositAmount || 0);
            const rawBalanceDisplay = Number(meta.balanceAmount || 0);
            const rawVoucherDisplay = Number(meta.voucherAmount || 0);
            const originalPLN = Number(meta.originalPLNTotal || 0);

            const grossPLN = originalPLN > 0
                ? originalPLN
                : convertToPLN(rawTotalDisplay, bookingCurrency);
            const voucherPLN = rawVoucherDisplay > 0
                ? (bookingCurrency === 'PLN' ? rawVoucherDisplay : convertToPLN(rawVoucherDisplay, bookingCurrency))
                : 0;
            const netPLN = Math.max(0, grossPLN - voucherPLN);
            const depositPLN = bookingCurrency === 'PLN'
                ? rawDepositDisplay
                : Math.round(netPLN * 0.1 * 100) / 100;
            const balancePLN = bookingCurrency === 'PLN'
                ? rawBalanceDisplay
                : Math.round((netPLN - depositPLN) * 100) / 100;
            const totalPLN = bookingCurrency === 'PLN'
                ? (depositPLN + balancePLN)
                : netPLN;

            const currencyNote = bookingCurrency !== 'PLN'
                ? `[Booked in ${bookingCurrency}: ${rawTotalDisplay} ${bookingCurrency} gross${rawVoucherDisplay > 0 ? ` - ${rawVoucherDisplay} ${bookingCurrency} voucher (${meta.voucherCode})` : ''} = ${rawDepositDisplay + rawBalanceDisplay} ${bookingCurrency} net (${totalPLN} PLN). Deposit paid on Stripe: ${rawDepositDisplay} ${bookingCurrency} (${depositPLN} PLN). Balance due: ${rawBalanceDisplay} ${bookingCurrency} (${balancePLN} PLN).]`
                : '';
            const combinedNotes = [meta.specialRequests?.trim(), currencyNote].filter(Boolean).join(' | ');
            const stripePmId = typeof intent.payment_method === 'string'
                ? intent.payment_method
                : intent.payment_method?.id || '';

            const errors: string[] = [];
            let zohoDealId = '';

            // 1. Create Zoho Booking record (in PLN)
            try {
                const { createBookingDeal, redeemVoucherInZoho } = await import('@/lib/zoho-booking');
                const zohoRes = await createBookingDeal({
                    room: { id: meta.roomId, name: meta.roomName },
                    checkIn: meta.checkIn,
                    checkOut: meta.checkOut,
                    nights: Number(meta.nights),
                    depositAmount: depositPLN,
                    balanceAmount: balancePLN,
                    totalAmount: totalPLN,
                    guest: {
                        name: meta.guestName,
                        email: meta.guestEmail,
                        phone: meta.guestPhone,
                        adults: Number(meta.adults),
                        children,
                        specialRequests: combinedNotes || undefined,
                        nipNumber: meta.nipNumber || undefined,
                    },
                    voucherCode: meta.voucherCode || undefined,
                    voucherAmount: voucherPLN > 0 ? voucherPLN : undefined,
                    stripeDepositId: intent.id,
                    stripeCustomerId: intent.customer as string,
                    stripePaymentMethodId: stripePmId || undefined,
                    locale: meta.locale,
                    currency: 'PLN',
                });
                zohoDealId = zohoRes.zohoDealId;
                console.log(`[Booking] Zoho Booking created: ${zohoDealId} (${bookingRef}) — ${totalPLN} PLN`);

                // 2. Redeem voucher in Zoho (non-fatal)
                if (meta.voucherCode && zohoDealId) {
                    try {
                        await redeemVoucherInZoho(meta.voucherCode, zohoDealId);
                        console.log(`[Booking] Voucher ${meta.voucherCode} redeemed`);
                    } catch (voucherErr) {
                        console.error('[Booking] Voucher redemption failed (non-fatal):', voucherErr);
                    }
                }
            } catch (zohoErr: any) {
                console.error('[Booking] CRITICAL: Zoho creation failed:', zohoErr);
                errors.push(`Zoho Error: ${zohoErr?.message || zohoErr}`);
                void logToStef('critical', 'Zoho booking creation failed in webhook', {
                    bookingRef,
                    error: zohoErr?.message || String(zohoErr),
                });
            }

            // 3. Create booking in Beds25 (in PLN) → blocks calendar immediately
            try {
                await createBeds25Booking({
                    bookingRef,
                    zohoBookingDealId: zohoDealId || bookingRef,
                    roomId: meta.roomId,
                    checkIn: meta.checkIn,
                    checkOut: meta.checkOut,
                    guestName: meta.guestName,
                    guestEmail: meta.guestEmail,
                    guestPhone: meta.guestPhone,
                    adults: Number(meta.adults),
                    children,
                    specialRequests: combinedNotes || undefined,
                    nipNumber: meta.nipNumber || undefined,
                    voucherCode: meta.voucherCode || undefined,
                    voucherAmount: voucherPLN > 0 ? voucherPLN : undefined,
                    depositAmount: depositPLN,
                    balanceAmount: balancePLN,
                    stripeDepositId: intent.id,
                    stripeCustomerId: intent.customer as string,
                    stripePaymentMethodId: stripePmId,
                    locale: meta.locale,
                    source: 'Website' as any,
                });
                console.log(`[Booking] Beds25 booking created, OTA blocked (${bookingRef})`);
            } catch (beds25Err: any) {
                console.error('[Booking] CRITICAL: Beds25 creation failed:', beds25Err);
                errors.push(`Beds25 Error: ${beds25Err?.message || beds25Err}`);
                void logToStef('critical', 'Beds25/IzeraStay booking creation failed in webhook', {
                    bookingRef,
                    error: beds25Err?.message || String(beds25Err),
                });
            }

            // 4. Always send Admin & Guest confirmation emails
            const emailPayload = {
                bookingRef,
                roomName: meta.roomName,
                checkIn: meta.checkIn,
                checkOut: meta.checkOut,
                nights: Number(meta.nights),
                guestName: meta.guestName,
                guestEmail: meta.guestEmail,
                guestPhone: meta.guestPhone,
                adults: Number(meta.adults),
                childrenCount: Array.isArray(children) ? children.length : 0,
                childrenAges: Array.isArray(children) && children.length > 0
                    ? children.map((c: any, idx: number) => `Child ${idx + 1}: ${c.age}y`).join(', ')
                    : undefined,
                specialRequests: meta.specialRequests || undefined,
                voucherCode: meta.voucherCode || undefined,
                totalPLN,
                depositPLN,
                balancePLN,
                paidCurrency: bookingCurrency,
                paidDepositDisplay: rawDepositDisplay,
                balanceDisplay: rawBalanceDisplay,
                locale: meta.locale,
            };

            await emailService.sendBookingToAdmin(emailPayload);
            if (meta.guestEmail) {
                await emailService.sendBookingConfirmationToGuest(emailPayload);
            }

            // 5. If any downstream sync error occurred, send alert email to admin
            if (errors.length > 0) {
                await emailService.sendAdminAlert(
                    `Webhook Sync Warning for Booking ${bookingRef}`,
                    `Payment succeeded (${intent.id}), but a downstream sync step reported an error:\n\n` +
                    `${errors.join('\n')}\n\n` +
                    `Booking Ref: ${bookingRef}\n` +
                    `PLN Breakdown: Total ${totalPLN} PLN | Deposit ${depositPLN} PLN | Balance ${balancePLN} PLN\n` +
                    `Meta Snapshot:\n${JSON.stringify(meta, null, 2)}`
                );
            }
            break;
        }

        case 'payment_intent.payment_failed': {
            const intent = event.data.object as Stripe.PaymentIntent;
            const meta = intent.metadata || {};
            const flow: 'booking' | 'voucher' | 'adoption' = meta.type === 'booking_deposit'
                ? 'booking'
                : meta.voucherCode
                    ? 'voucher'
                    : 'adoption';
            const amountDisplay = `${((intent.amount || 0) / 100).toFixed(2)} ${(intent.currency || 'pln').toUpperCase()}`;
            const customerEmail = meta.guestEmail || meta.buyerEmail || intent.receipt_email || undefined;
            const errMsg = intent.last_payment_error?.message || 'Card / payment method failed';

            await emailService.sendPurchaseAttemptToAdmin({
                flow,
                stage: 'payment_failed',
                amountDisplay,
                customerName: meta.guestName || undefined,
                customerEmail,
                customerPhone: meta.guestPhone || undefined,
                reference: meta.bookingRef || meta.voucherCode || intent.id,
                summary: `Payment failed (${meta.roomName || meta.alpaca || meta.voucherCode || intent.description || 'Stripe checkout'})`,
                details: {
                    Room: meta.roomName,
                    Dates: meta.checkIn && meta.checkOut ? `${meta.checkIn} -> ${meta.checkOut}` : undefined,
                    Alpaca: meta.alpaca,
                    Tier: meta.tier,
                    'Voucher Code': meta.voucherCode,
                },
                errorMessage: errMsg,
                stripeId: intent.id,
            });
            void logToStef('warn', `Stripe payment_intent.payment_failed (${flow})`, {
                intentId: intent.id,
                reference: meta.bookingRef || meta.voucherCode,
                customerEmail,
                error: errMsg,
            });
            break;
        }

        case 'checkout.session.expired': {
            const session = event.data.object as Stripe.Checkout.Session;
            const meta = session.metadata || {};
            const flow: 'voucher' | 'adoption' = meta.voucherCode ? 'voucher' : 'adoption';
            const amountDisplay = `${((session.amount_total || 0) / 100).toFixed(2)} ${(session.currency || 'pln').toUpperCase()}`;
            const customerEmail = session.customer_details?.email || meta.buyerEmail || meta.recipientEmail || undefined;

            await emailService.sendPurchaseAttemptToAdmin({
                flow,
                stage: 'checkout_expired',
                amountDisplay,
                customerName: session.customer_details?.name || undefined,
                customerEmail,
                reference: meta.voucherCode || session.id,
                summary: `Checkout session expired unpaid (${meta.alpaca ? `${meta.alpaca} ${meta.tier || ''}` : meta.voucherCode || 'Checkout'})`,
                details: {
                    Alpaca: meta.alpaca,
                    Tier: meta.tier,
                    'Voucher Code': meta.voucherCode,
                    Locale: meta.locale,
                },
                stripeId: session.id,
            });
            break;
        }
    }

    return NextResponse.json({ received: true });
}
