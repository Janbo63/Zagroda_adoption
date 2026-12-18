import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { generateVoucherCode, calculateExpirationDate, VOUCHER_AMOUNTS } from '@/lib/voucher-utils';
import { emailService } from '@/lib/email-service';
import { logToStef } from '@/lib/stef-logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2026-01-28.clover' as any,
});

export async function POST(request: Request) {
    let reqBody: any = {};
    try {
        reqBody = await request.json();
        const { amount, currency, buyerEmail, recipientEmail, recipientName, personalMessage, locale } = reqBody;

        // Validate amount
        const validAmounts = VOUCHER_AMOUNTS[currency as 'EUR' | 'PLN'];
        if (!validAmounts || !validAmounts.includes(amount)) {
            return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
        }

        // Validate currency
        if (currency !== 'EUR' && currency !== 'PLN') {
            return NextResponse.json({ error: 'Invalid currency' }, { status: 400 });
        }

        // Generate voucher code (uniqueness will be handled by Zoho later)
        const voucherCode = generateVoucherCode();
        const expiresAt = calculateExpirationDate();

        // TODO: Transition database persistence to Zoho CRM
        console.log(`Preparing voucher ${voucherCode} for purchase. Sync will happen on payment.`);

        // Origin for redirect URLs
        const origin = request.headers.get('origin');

        // Create Stripe Checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            billing_address_collection: 'required', // Collect billing details including name
            ...(buyerEmail ? { customer_email: buyerEmail } : {}),
            line_items: [
                {
                    price_data: {
                        currency: currency.toLowerCase(),
                        product_data: {
                            name: `Alpaca Farm Gift Voucher - ${amount / 100} ${currency}`,
                            description: recipientName
                                ? `For ${recipientName}`
                                : 'Redeemable for farm activities, stays, and adoptions',
                            images: [`${origin}/images/voucher-preview.jpg`],
                        },
                        unit_amount: amount,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${origin}/${locale}/vouchers/success?session_id={CHECKOUT_SESSION_ID}&voucher_code=${voucherCode}&amount=${amount}&currency=${currency}`,
            cancel_url: `${origin}/${locale}/vouchers`,
            metadata: {
                voucherCode,
                buyerEmail: buyerEmail || '',
                recipientEmail: recipientEmail || '',
                recipientName: recipientName || '',
                personalMessage: personalMessage || '',
                amount: amount.toString(),
                currency,
                locale: locale || 'pl'
            },
        });

        try {
            await emailService.sendPurchaseAttemptToAdmin({
                flow: 'voucher',
                stage: 'attempt_started',
                amountDisplay: `${amount / 100} ${currency}`,
                customerEmail: buyerEmail || recipientEmail || undefined,
                reference: voucherCode,
                summary: `Gift Voucher checkout started (${voucherCode})`,
                details: {
                    'Voucher Code': voucherCode,
                    'Buyer Email': buyerEmail || 'not entered yet',
                    'Recipient Name': recipientName || '—',
                    'Recipient Email': recipientEmail || '—',
                    Message: personalMessage || '—',
                    Locale: locale || 'pl',
                },
                stripeId: session.id,
            });
        } catch (notifyErr) {
            console.error('Voucher Attempt Alert Error:', notifyErr);
            void logToStef('critical', 'Failed to send voucher attempt alert', {
                voucherCode,
                error: notifyErr instanceof Error ? notifyErr.message : String(notifyErr),
            });
        }

        return NextResponse.json({ url: session.url, voucherCode });
    } catch (err: any) {
        console.error('Voucher Purchase Error:', err);
        void emailService.sendPurchaseAttemptToAdmin({
            flow: 'voucher',
            stage: 'attempt_error',
            amountDisplay: reqBody?.amount ? `${Number(reqBody.amount) / 100} ${reqBody?.currency || ''}`.trim() : 'Unknown',
            customerEmail: reqBody?.buyerEmail || reqBody?.recipientEmail || undefined,
            summary: 'Gift Voucher checkout initialization failed',
            details: {
                'Buyer Email': reqBody?.buyerEmail,
                'Recipient Email': reqBody?.recipientEmail,
                Locale: reqBody?.locale || 'pl',
            },
            errorMessage: err?.message || String(err),
        });
        void logToStef('critical', 'Voucher checkout initialization failed', {
            error: err?.message || String(err),
        });
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
