'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as fpixel from '@/lib/fpixel';
import { trackEvent } from '@/lib/analytics';

const COPY: Record<string, {
    title: string;
    body: string;
    codeLabel: string;
    validLine: string;
    emailLine: string;
    backHome: string;
}> = {
    pl: {
        title: 'Płatność zakończona!',
        body: 'Twój voucher podarunkowy został utworzony, a gotowy plik PDF wysłaliśmy właśnie na podany adres e-mail wraz z kodem i instrukcją realizacji.',
        codeLabel: 'Kod vouchera',
        validLine: 'Ważny przez 12 miesięcy',
        emailLine: 'Sprawdź skrzynkę e-mail (również folder Spam / Oferty)',
        backHome: 'Wróć na stronę główną',
    },
    cs: {
        title: 'Platba proběhla úspěšně!',
        body: 'Váš dárkový poukaz byl vytvořen a připravené PDF jsme právě odeslali na uvedený e-mail včetně kódu a pokynů k uplatnění.',
        codeLabel: 'Kód poukazu',
        validLine: 'Platnost 12 měsíců',
        emailLine: 'Zkontrolujte svůj e-mail',
        backHome: 'Zpět na úvodní stránku',
    },
    de: {
        title: 'Zahlung erfolgreich!',
        body: 'Ihr Geschenkgutschein wurde erstellt und die fertige PDF-Datei mit dem Code und den Einlösehinweisen wurde soeben per E-Mail versandt.',
        codeLabel: 'Gutscheincode',
        validLine: '12 Monate gültig',
        emailLine: 'Bitte prüfen Sie Ihr E-Mail-Postfach',
        backHome: 'Zurück zur Startseite',
    },
    nl: {
        title: 'Betaling geslaagd!',
        body: 'Je cadeaubon is aangemaakt en de PDF met code en verzilverinstructies is zojuist per e-mail verzonden.',
        codeLabel: 'Vouchercode',
        validLine: '12 maanden geldig',
        emailLine: 'Controleer je e-mail voor de bevestiging',
        backHome: 'Terug naar home',
    },
    en: {
        title: 'Payment Successful!',
        body: 'Your gift voucher has been created and the printable PDF with your voucher code and redemption instructions has been emailed.',
        codeLabel: 'Voucher Code',
        validLine: 'Valid for 12 months',
        emailLine: 'Check your email for confirmation',
        backHome: 'Return to Home',
    },
};

export default function VoucherSuccessPage() {
    const params = useParams();
    const locale = (params?.locale as string) || 'en';
    const copy = COPY[locale] || COPY.en;
    const searchParams = useSearchParams();
    const voucherCodeParam = searchParams?.get('voucher_code') || searchParams?.get('voucher_id');
    const sessionId = searchParams?.get('session_id');
    const [voucherCode, setVoucherCode] = useState<string | null>(voucherCodeParam);
    const [copied, setCopied] = useState(false);

    const amount = searchParams?.get('amount');
    const currency = searchParams?.get('currency');

    useEffect(() => {
        if (voucherCodeParam) {
            setVoucherCode(voucherCodeParam);
        }

        if (voucherCodeParam && amount && currency) {
            const dedupeKey = `pixel_voucher_purchase_${sessionId || voucherCodeParam}`;
            try {
                if (sessionStorage.getItem(dedupeKey)) {
                    return;
                }
                sessionStorage.setItem(dedupeKey, '1');
            } catch {
                // Ignore storage access errors in private mode
            }

            const parsedAmount = Number(amount);
            const value = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount / 100 : 0;

            fpixel.event('Purchase', {
                currency,
                value,
                content_name: 'Alpaca Gift Voucher',
                content_category: 'Voucher',
                content_ids: [voucherCodeParam],
                content_type: 'product',
            });
            trackEvent('purchase', {
                transaction_id: sessionId || voucherCodeParam,
                currency,
                value,
                item_category: 'Voucher',
            });
        }
    }, [voucherCodeParam, sessionId, amount, currency]);

    const copyCode = () => {
        if (voucherCode) {
            navigator.clipboard.writeText(voucherCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full text-center"
            >
                <div className="bg-white rounded-3xl shadow-2xl p-8 border-4 border-green-100">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Check className="w-12 h-12 text-green-600" />
                    </div>

                    <h1 className="text-3xl font-extrabold text-stone-900 mb-4">
                        {copy.title}
                    </h1>

                    <p className="text-stone-600 mb-6">
                        {copy.body}
                    </p>

                    {voucherCode && (
                        <div className="bg-stone-50 p-4 rounded-xl mb-6">
                            <p className="text-sm font-medium text-stone-500 mb-2">{copy.codeLabel}</p>
                            <div className="flex items-center gap-2">
                                <code className="flex-1 text-lg font-bold text-orange-600 tracking-wider">
                                    {voucherCode}
                                </code>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={copyCode}
                                >
                                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                </Button>
                            </div>
                        </div>
                    )}

                    <div className="space-y-2 text-sm text-stone-500">
                        <p>✨ {copy.validLine}</p>
                        <p>📧 {copy.emailLine}</p>
                    </div>

                    <div className="mt-8">
                        <Button
                            size="lg"
                            onClick={() => window.location.href = `/${locale}`}
                            className="w-full"
                        >
                            {copy.backHome}
                        </Button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
