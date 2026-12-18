import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { emailService } from '@/lib/email-service';
import { logToStef } from '@/lib/stef-logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2026-01-28.clover' as any,
});

const TIER_PRICES: Record<string, number> = {
    bronze: 14900, // 149.00 PLN
    silver: 34900, // 349.00 PLN
    gold: 99900, // 999.00 PLN
};

export async function POST(request: Request) {
    let reqBody: any = {};
    try {
        reqBody = await request.json();
        const { tier, alpaca, locale, campaign, email } = reqBody;

        if (!tier || !alpaca) {
            return NextResponse.json({ error: 'Missing tier or alpaca' }, { status: 400 });
        }

        const price = TIER_PRICES[tier.toLowerCase()];
        if (!price) {
            return NextResponse.json({ error: 'Invalid tier' }, { status: 400 });
        }

        // TODO: The adoption record will be created in Zoho CRM via the session results
        console.log(`Initiating checkout for ${alpaca} - ${tier}. Ready for Zoho sync.`);

        // Origin for redirect URLs
        const origin = request.headers.get('origin');

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            billing_address_collection: 'required', // Collect billing details including name
            customer_email: email, // If we have it
            line_items: [
                {
                    price_data: {
                        currency: 'pln',
                        product_data: {
                            name: `Alpaca Adoption - ${tier.toUpperCase()} Package`,
                            description: `Annual adoption of ${alpaca}`,
                            images: [`${origin}/images/Alpacas/${alpaca}.jpg`],
                        },
                        unit_amount: price,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${origin}/${locale}/adopt/success?session_id={CHECKOUT_SESSION_ID}&tier=${tier}&alpaca=${alpaca}&amount=${price}`,
            cancel_url: `${origin}/${locale}/adopt`,
            metadata: {
                tier,
                alpaca,
                campaign: campaign || "winter-vol-liefde",
                locale: locale || 'pl'
            },
        });

        try {
            await emailService.sendPurchaseAttemptToAdmin({
                flow: 'adoption',
                stage: 'attempt_started',
                amountDisplay: `${(price / 100).toFixed(0)} PLN`,
                customerEmail: email || undefined,
                reference: session.id,
                summary: `Alpaca Adoption attempt: ${alpaca} (${tier.toUpperCase()})`,
                details: {
                    Alpaca: alpaca,
                    Tier: tier,
                    Locale: locale || 'pl',
                    Campaign: campaign || 'winter-vol-liefde',
                },
                stripeId: session.id,
            });
        } catch (notifyErr) {
            console.error('Adoption Attempt Alert Error:', notifyErr);
            void logToStef('critical', 'Failed to send adoption attempt alert', {
                alpaca,
                tier,
                error: notifyErr instanceof Error ? notifyErr.message : String(notifyErr),
            });
        }

        return NextResponse.json({ url: session.url });
    } catch (err: any) {
        console.error('Stripe Session Error:', err);
        void emailService.sendPurchaseAttemptToAdmin({
            flow: 'adoption',
            stage: 'attempt_error',
            amountDisplay: reqBody?.tier ? `Tier ${String(reqBody.tier).toUpperCase()}` : 'Unknown',
            customerEmail: reqBody?.email || undefined,
            summary: `Alpaca Adoption checkout initialization failed (${reqBody?.alpaca || 'unknown'})`,
            details: {
                Alpaca: reqBody?.alpaca,
                Tier: reqBody?.tier,
                Locale: reqBody?.locale || 'pl',
            },
            errorMessage: err?.message || String(err),
        });
        void logToStef('critical', 'Adoption checkout initialization failed', {
            alpaca: reqBody?.alpaca,
            tier: reqBody?.tier,
            error: err?.message || String(err),
        });
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
