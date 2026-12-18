/**
 * Email Service Utility
 * Sends adoption certificates via email
 */

import nodemailer, { type SendMailOptions, type Transporter } from 'nodemailer';
import fs from 'fs';
import { logToStef } from '@/lib/stef-logger';

const MANDATORY_ADMIN_RECIPIENTS = [
    'jan@futuresolutionsjf.com',
    'fura.dorota@wp.pl',
    'janskifura@gmail.com',
    'admin@zagrodaalpakoterapii.com',
];

const DEAD_ADMIN_EMAILS = new Set(['info@zagrodaalpakoterapii.com']);

/**
 * Resolve deduplicated admin notification recipients, ALWAYS guaranteeing
 * jan@futuresolutionsjf.com and fura.dorota@wp.pl and stripping dead addresses.
 */
export function getAdminRecipients(override?: string): string {
    const rawTokens = [
        ...(override ? override.split(/[,;]+/) : []),
        ...(process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.split(/[,;]+/) : []),
        ...MANDATORY_ADMIN_RECIPIENTS,
    ];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const token of rawTokens) {
        const addr = token.trim();
        if (!addr) continue;
        const lower = addr.toLowerCase();
        if (DEAD_ADMIN_EMAILS.has(lower) || seen.has(lower)) continue;
        seen.add(lower);
        result.push(addr);
    }
    return result.join(',');
}

export interface CertificateEmailData {
    email: string;
    adopterName: string;
    alpacaName: string;
    pdfPath: string;
    locale: 'en' | 'pl';
}

export interface VoucherEmailData {
    adminEmail?: string;
    voucherCode: string;
    amount: number;
    currency: string;
    buyerName: string;
    buyerEmail: string;
    pdfPath?: string;
    recipientEmail?: string;
    customerEmailSent?: boolean;
}

export interface CustomerVoucherEmailData {
    toEmail: string;
    ccEmail?: string;
    voucherCode: string;
    amount: number;
    currency: string;
    buyerName: string;
    recipientName?: string;
    personalMessage?: string;
    expiryDate: string;
    pdfPath: string;
    locale?: string;
}

export interface AdoptionAdminEmailData {
    adminEmail?: string;
    adopterName: string;
    adopterEmail: string;
    alpacaName: string;
    tier: string;
    amount: number;
    pdfPath?: string;
}

export interface PurchaseAttemptEmailData {
    flow: 'adoption' | 'voucher' | 'booking';
    stage: 'attempt_started' | 'attempt_error' | 'payment_failed' | 'checkout_expired';
    amountDisplay: string;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    reference?: string;
    summary: string;
    details?: Record<string, string | number | undefined>;
    errorMessage?: string;
    stripeId?: string;
}

export interface BookingNotificationData {
    bookingRef: string;
    roomName: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    adults: number;
    childrenCount: number;
    childrenAges?: string;
    specialRequests?: string;
    voucherCode?: string;
    totalPLN: number;
    depositPLN: number;
    balancePLN: number;
    paidCurrency: string;
    paidDepositDisplay: number;
    balanceDisplay: number;
    locale?: string;
}

export class EmailService {
    private transporter: Transporter;

    constructor() {
        // Configure SMTP transporter
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.zoho.eu',
            port: parseInt(process.env.SMTP_PORT || '465'),
            secure: process.env.SMTP_SECURE === 'true' || true, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    private escapeHtml(text: string): string {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Send adoption certificate email
     */
    async sendCertificate(data: CertificateEmailData): Promise<boolean> {
        try {
            const { subject, html } = this.getEmailContent(data);

            const mailOptions = {
                from: process.env.EMAIL_FROM || 'Zagroda Alpakoterapii <jeff@futuresolutionsjf.com>',
                replyTo: process.env.CONTACT_EMAIL || 'admin@zagrodaalpakoterapii.com',
                to: data.email,
                subject: subject,
                html: html,
                attachments: [
                    {
                        filename: `Adoption-Certificate-${data.alpacaName}.pdf`,
                        path: data.pdfPath,
                        contentType: 'application/pdf'
                    }
                ]
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Certificate email sent:', info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending certificate email:', error);
            void logToStef('critical', 'Failed sending adoption certificate email to customer', {
                email: data.email,
                alpacaName: data.alpacaName,
                error: error instanceof Error ? error.message : String(error),
            });
            return false;
        }
    }

    /**
     * Send gift voucher PDF directly to the buyer/recipient
     */
    async sendVoucherToCustomer(data: CustomerVoucherEmailData): Promise<boolean> {
        try {
            const lang = data.locale && ['pl', 'cs', 'de', 'en'].includes(data.locale) ? data.locale : 'en';
            const amountDisplay = `${(data.amount / 100).toFixed(data.amount % 100 === 0 ? 0 : 2)} ${data.currency}`;
            const safeBuyer = this.escapeHtml(data.buyerName || 'Zagroda Guest');
            const safeRecipient = data.recipientName ? this.escapeHtml(data.recipientName) : '';
            const safeMessage = data.personalMessage ? this.escapeHtml(data.personalMessage) : '';

            const i18n: Record<string, {
                subject: string;
                heading: string;
                greeting: string;
                intro: string;
                valueLabel: string;
                codeLabel: string;
                validLabel: string;
                fromLabel: string;
                redeem: string;
                regards: string;
            }> = {
                pl: {
                    subject: `🎁 Twój Voucher Podarunkowy (${amountDisplay}) — Zagroda Alpakoterapii [${data.voucherCode}]`,
                    heading: 'Twój Voucher Podarunkowy jest gotowy! 🦙🎄',
                    greeting: safeRecipient ? `Dzień dobry ${safeRecipient},` : 'Dzień dobry,',
                    intro: 'w załączniku przesyłamy imienny voucher podarunkowy w formacie PDF, gotowy do wydruku lub wręczenia w prezencie.',
                    valueLabel: 'Wartość vouchera',
                    codeLabel: 'Kod vouchera',
                    validLabel: 'Ważny do',
                    fromLabel: 'Od',
                    redeem: 'Voucher można zrealizować przez 12 miesięcy na spacery z alpakami, wizyty w zimowej stodole oraz pobyty w Zagrodzie Alpakoterapii (Orłowice 24, 59-630 Mirsk). Aby umówić termin, napisz do nas na WhatsApp: <strong>+48 695 545 330</strong> lub odpowiedz na ten e-mail.',
                    regards: 'Serdecznie pozdrawiamy z Gór Izerskich,',
                },
                cs: {
                    subject: `🎁 Váš dárkový poukaz (${amountDisplay}) — Zagroda Alpakoterapii [${data.voucherCode}]`,
                    heading: 'Váš dárkový poukaz je připraven! 🦙🎄',
                    greeting: safeRecipient ? `Dobrý den, ${safeRecipient},` : 'Dobrý den,',
                    intro: 'v příloze posíláme dárkový poukaz ve formátu PDF připravený k tisku nebo darování.',
                    valueLabel: 'Hodnota poukazu',
                    codeLabel: 'Kód poukazu',
                    validLabel: 'Platnost do',
                    fromLabel: 'Od',
                    redeem: 'Poukaz platí 12 měsíců na procházky s alpakami, návštěvu zimní stodoly i pobyty v Zagrodě Alpakoterapii (Orłowice 24, 59-630 Mirsk). Termín domluvíte přes WhatsApp: <strong>+48 695 545 330</strong> nebo odpovědí na tento e-mail.',
                    regards: 'Srdečně zdravíme z Jizerských hor,',
                },
                de: {
                    subject: `🎁 Ihr Geschenkgutschein (${amountDisplay}) — Zagroda Alpakoterapii [${data.voucherCode}]`,
                    heading: 'Ihr Geschenkgutschein ist fertig! 🦙🎄',
                    greeting: safeRecipient ? `Guten Tag ${safeRecipient},` : 'Guten Tag,',
                    intro: 'im Anhang finden Sie Ihren persönlichen Geschenkgutschein als druckfertige PDF-Datei.',
                    valueLabel: 'Gutscheinwert',
                    codeLabel: 'Gutscheincode',
                    validLabel: 'Gültig bis',
                    fromLabel: 'Von',
                    redeem: 'Der Gutschein ist 12 Monate gültig für Alpaka-Spaziergänge, Besuche in unserer Winterscheune und Aufenthalte in der Zagroda Alpakoterapii (Orłowice 24, 59-630 Mirsk). Zur Terminvereinbarung schreiben Sie uns per WhatsApp an <strong>+48 695 545 330</strong> oder antworten Sie auf diese E-Mail.',
                    regards: 'Herzliche Grüße aus dem Isergebirge,',
                },
                en: {
                    subject: `🎁 Your Gift Voucher (${amountDisplay}) — Zagroda Alpakoterapii [${data.voucherCode}]`,
                    heading: 'Your Gift Voucher is Ready! 🦙🎄',
                    greeting: safeRecipient ? `Hello ${safeRecipient},` : 'Hello,',
                    intro: 'please find your printable Gift Voucher attached as a PDF file.',
                    valueLabel: 'Voucher Value',
                    codeLabel: 'Voucher Code',
                    validLabel: 'Valid Until',
                    fromLabel: 'From',
                    redeem: 'Redeemable for 12 months towards alpaca walks, cosy winter barn visits, and stays at Zagroda Alpakoterapii (Orłowice 24, 59-630 Mirsk, Poland). To book your date, message us on WhatsApp at <strong>+48 695 545 330</strong> or reply to this email.',
                    regards: 'Warm regards from the Izera Mountains,',
                },
            };

            const c = i18n[lang];
            const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1c1917;">
                    <div style="background: linear-gradient(135deg, #92400e 0%, #d97706 100%); padding: 28px 24px; border-radius: 12px 12px 0 0; text-align: center;">
                        <h1 style="margin: 0; color: #ffffff; font-size: 24px;">${c.heading}</h1>
                    </div>
                    <div style="background-color: #ffffff; padding: 28px 24px; border: 1px solid #e7e5e4; border-top: none; border-radius: 0 0 12px 12px;">
                        <p style="font-size: 16px; margin-top: 0;">${c.greeting}</p>
                        <p style="font-size: 15px; line-height: 1.6; color: #44403c;">${c.intro}</p>
                        <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 18px; margin: 20px 0;">
                            <p style="margin: 6px 0;"><strong>${c.valueLabel}:</strong> ${amountDisplay}</p>
                            <p style="margin: 6px 0;"><strong>${c.codeLabel}:</strong> <code style="background: #fef3c7; padding: 4px 8px; border-radius: 4px; font-weight: bold; color: #92400e;">${data.voucherCode}</code></p>
                            <p style="margin: 6px 0;"><strong>${c.validLabel}:</strong> ${data.expiryDate}</p>
                            <p style="margin: 6px 0;"><strong>${c.fromLabel}:</strong> ${safeBuyer}</p>
                            ${safeMessage ? `<p style="margin: 12px 0 0 0; font-style: italic; color: #57534e;">"${safeMessage}"</p>` : ''}
                        </div>
                        <p style="font-size: 14px; line-height: 1.6; color: #57534e;">${c.redeem}</p>
                        <p style="font-size: 14px; margin-top: 24px; color: #44403c;">
                            ${c.regards}<br/>
                            <strong>Dorota &amp; Jan Fura — Zagroda Alpakoterapii</strong><br/>
                            Orłowice 24, 59-630 Mirsk • <a href="https://zagrodaalpakoterapii.com" style="color: #b45309;">zagrodaalpakoterapii.com</a>
                        </p>
                    </div>
                </div>
            `;

            const mailOptions: SendMailOptions = {
                from: process.env.EMAIL_FROM || 'Zagroda Alpakoterapii <jeff@futuresolutionsjf.com>',
                replyTo: process.env.CONTACT_EMAIL || 'admin@zagrodaalpakoterapii.com',
                to: data.toEmail,
                subject: c.subject,
                html,
                attachments: [
                    {
                        filename: `Voucher-${data.voucherCode}.pdf`,
                        path: data.pdfPath,
                        contentType: 'application/pdf'
                    }
                ]
            };

            if (data.ccEmail && data.ccEmail.toLowerCase() !== data.toEmail.toLowerCase()) {
                mailOptions.cc = data.ccEmail;
            }

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Customer voucher email sent:', info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending customer voucher email:', error);
            void logToStef('critical', 'Failed sending voucher PDF email to customer', {
                toEmail: data.toEmail,
                voucherCode: data.voucherCode,
                error: error instanceof Error ? error.message : String(error),
            });
            return false;
        }
    }

    /**
     * Send voucher to admin
     */
    async sendVoucherToAdmin(data: VoucherEmailData): Promise<boolean> {
        try {
            const subject = `🎫 New Voucher Order: ${data.voucherCode}`;
            const amountDisplay = `${data.amount / 100} ${data.currency}`;
            const deliveryTarget = data.recipientEmail || data.buyerEmail;
            const hasPdf = Boolean(data.pdfPath && fs.existsSync(data.pdfPath));
            const statusLine = data.customerEmailSent === true
                ? `<span style="color: #059669; font-weight: bold;">✅ Automatically emailed PDF to ${this.escapeHtml(deliveryTarget)}.</span>`
                : data.customerEmailSent === false
                    ? `<span style="color: #dc2626; font-weight: bold;">⚠️ Automatic customer email did not send — please forward this PDF to ${this.escapeHtml(deliveryTarget)}.</span>`
                    : `<strong>Action Required:</strong> Review and forward this PDF to the buyer/recipient.`;

            const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #D97706;">New Voucher Purchased! 🎫</h1>
                    <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb;">
                        <p><strong>Buyer:</strong> ${this.escapeHtml(data.buyerName)} (<a href="mailto:${this.escapeHtml(data.buyerEmail)}">${this.escapeHtml(data.buyerEmail)}</a>)</p>
                        ${data.recipientEmail ? `<p><strong>Recipient Email:</strong> <a href="mailto:${this.escapeHtml(data.recipientEmail)}">${this.escapeHtml(data.recipientEmail)}</a></p>` : ''}
                        <p><strong>Amount:</strong> ${this.escapeHtml(amountDisplay)}</p>
                        <p><strong>Code:</strong> <code style="background: #fee2e2; padding: 4px 8px; border-radius: 4px; font-weight: bold;">${this.escapeHtml(data.voucherCode)}</code></p>
                    </div>
                    <p style="margin-top: 20px; line-height: 1.6;">
                        ${hasPdf ? 'Please find the generated voucher PDF attached.<br>' : '⚠️ Voucher PDF generation failed — check Stef logs and generate manually.<br>'}
                        ${statusLine}
                    </p>
                </div>
            `;

            const mailOptions: SendMailOptions = {
                from: process.env.EMAIL_FROM || 'Zagroda Alpakoterapii <jeff@futuresolutionsjf.com>',
                to: getAdminRecipients(data.adminEmail),
                subject,
                html,
            };
            if (hasPdf && data.pdfPath) {
                mailOptions.attachments = [
                    {
                        filename: `Voucher-${data.voucherCode}.pdf`,
                        path: data.pdfPath,
                        contentType: 'application/pdf',
                    },
                ];
            }

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Voucher email sent to admin:', info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending voucher email:', error);
            void logToStef('critical', 'Failed sending voucher admin notification email', {
                voucherCode: data.voucherCode,
                error: error instanceof Error ? error.message : String(error),
            });
            return false;
        }
    }

    /**
     * Send adoption notification to admin
     */
    async sendAdoptionToAdmin(data: AdoptionAdminEmailData): Promise<boolean> {
        try {
            const amountDisplay = `${data.amount / 100} PLN`;
            const subject = `🦙 New Adoption: ${data.alpacaName} (${data.tier.toUpperCase()})`;

            const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #10b981;">New Alpaca Adoption! 🦙</h1>
                    <div style="background-color: #ecfdf5; padding: 20px; border-radius: 8px; border: 1px solid #a7f3d0;">
                        <p><strong>Adopter:</strong> ${this.escapeHtml(data.adopterName)} (<a href="mailto:${this.escapeHtml(data.adopterEmail)}">${this.escapeHtml(data.adopterEmail)}</a>)</p>
                        <p><strong>Alpaca:</strong> ${this.escapeHtml(data.alpacaName)}</p>
                        <p><strong>Tier:</strong> <span style="background: #d1fae5; padding: 4px 8px; border-radius: 4px; font-weight: bold;">${this.escapeHtml(data.tier.toUpperCase())}</span></p>
                        <p><strong>Amount:</strong> ${this.escapeHtml(amountDisplay)}</p>
                    </div>
                    <p style="margin-top: 20px; line-height: 1.6;">
                        A new adoption has been confirmed and paid via Stripe.<br>
                        The adoption certificate has been generated and attached to the Zoho CRM record.
                        ${data.pdfPath ? '<br><strong>Certificate PDF is also attached to this email.</strong>' : ''}
                    </p>
                    <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">
                        <strong>Action Required:</strong> Send the adoption welcome pack and certificate to the adopter.
                    </p>
                </div>
            `;

            const mailOptions: SendMailOptions = {
                from: process.env.EMAIL_FROM || 'Zagroda Alpakoterapii <jeff@futuresolutionsjf.com>',
                to: getAdminRecipients(data.adminEmail),
                subject,
                html,
            };

            if (data.pdfPath && fs.existsSync(data.pdfPath)) {
                mailOptions.attachments = [{
                    filename: `Adoption-Certificate-${data.alpacaName}.pdf`,
                    path: data.pdfPath,
                    contentType: 'application/pdf',
                }];
            }

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Adoption admin notification sent:', info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending adoption admin email:', error);
            void logToStef('critical', 'Failed sending adoption admin notification email', {
                adopterEmail: data.adopterEmail,
                alpacaName: data.alpacaName,
                error: error instanceof Error ? error.message : String(error),
            });
            return false;
        }
    }

    /**
     * Send new accommodation booking notification to admin (Jan & Dorota Fura)
     */
    async sendBookingToAdmin(data: BookingNotificationData): Promise<boolean> {
        try {
            const recipients = getAdminRecipients();
            const subject = `🏡 New Website Booking [${data.bookingRef}]: ${data.guestName} (${data.checkIn} → ${data.checkOut})`;
            const foreignNote = data.paidCurrency !== 'PLN'
                ? `<p><strong>Guest Paid Currency (${this.escapeHtml(data.paidCurrency)}):</strong> Deposit ${data.paidDepositDisplay} ${this.escapeHtml(data.paidCurrency)} paid | Balance ${data.balanceDisplay} ${this.escapeHtml(data.paidCurrency)}</p>`
                : '';

            const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #059669;">New Website Booking Confirmed! 🏡🦙</h1>
                    <div style="background-color: #ecfdf5; padding: 20px; border-radius: 8px; border: 1px solid #a7f3d0;">
                        <p><strong>Booking Ref:</strong> <code>${this.escapeHtml(data.bookingRef)}</code></p>
                        <p><strong>Room:</strong> ${this.escapeHtml(data.roomName)}</p>
                        <p><strong>Dates:</strong> ${this.escapeHtml(data.checkIn)} → ${this.escapeHtml(data.checkOut)} (${data.nights} nights)</p>
                        <p><strong>Guest:</strong> ${this.escapeHtml(data.guestName)} (<a href="mailto:${this.escapeHtml(data.guestEmail)}">${this.escapeHtml(data.guestEmail)}</a> | ${this.escapeHtml(data.guestPhone)})</p>
                        <p><strong>Occupancy:</strong> ${data.adults} adult(s), ${data.childrenCount} child(ren)${data.childrenAges ? ` (${this.escapeHtml(data.childrenAges)})` : ''}</p>
                        ${data.voucherCode ? `<p><strong>Voucher Applied:</strong> ${this.escapeHtml(data.voucherCode)}</p>` : ''}
                        <hr style="border: 0; border-top: 1px solid #a7f3d0; margin: 12px 0;" />
                        <p><strong>Total Stay (Net PLN):</strong> ${data.totalPLN.toFixed(2)} PLN</p>
                        <p><strong>10% Deposit Paid (Stripe):</strong> <span style="color: #059669; font-weight: bold;">${data.depositPLN.toFixed(2)} PLN</span></p>
                        <p><strong>90% Balance Due:</strong> <strong>${data.balancePLN.toFixed(2)} PLN</strong></p>
                        ${foreignNote}
                        ${data.specialRequests ? `<p><strong>Special Requests / Notes:</strong> ${this.escapeHtml(data.specialRequests)}</p>` : ''}
                    </div>
                </div>
            `;

            const info = await this.transporter.sendMail({
                from: process.env.EMAIL_FROM || 'Zagroda Alpakoterapii <jeff@futuresolutionsjf.com>',
                to: recipients,
                subject,
                html,
            });
            console.log('Booking admin notification sent:', info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending booking admin notification:', error);
            void logToStef('critical', 'Failed sending booking admin notification email', {
                bookingRef: data.bookingRef,
                guestEmail: data.guestEmail,
                error: error instanceof Error ? error.message : String(error),
            });
            return false;
        }
    }

    /**
     * Send immediate admin notification whenever a customer starts, fails, or abandons a purchase attempt
     */
    async sendPurchaseAttemptToAdmin(data: PurchaseAttemptEmailData): Promise<boolean> {
        try {
            const stageConfig: Record<PurchaseAttemptEmailData['stage'], { badge: string; title: string; color: string; bg: string; border: string }> = {
                attempt_started: {
                    badge: '🛒 Purchase Attempt',
                    title: 'Customer Started Checkout / Payment',
                    color: '#1d4ed8',
                    bg: '#eff6ff',
                    border: '#bfdbfe',
                },
                payment_failed: {
                    badge: '❌ Payment Failed',
                    title: 'Stripe Card / Payment Failed',
                    color: '#dc2626',
                    bg: '#fef2f2',
                    border: '#fecaca',
                },
                checkout_expired: {
                    badge: '⏳ Checkout Abandoned/Expired',
                    title: 'Customer Left Stripe Checkout Unpaid',
                    color: '#d97706',
                    bg: '#fffbeb',
                    border: '#fde68a',
                },
                attempt_error: {
                    badge: '🚨 Checkout Error',
                    title: 'Checkout Initialization Error',
                    color: '#dc2626',
                    bg: '#fef2f2',
                    border: '#fecaca',
                },
            };

            const cfg = stageConfig[data.stage];
            const flowLabel = data.flow.toUpperCase();
            const subject = `${cfg.badge} [${flowLabel}]: ${data.summary} (${data.amountDisplay})`;
            const cetTime = new Date().toLocaleString('en-GB', {
                timeZone: 'Europe/Warsaw',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            });

            const detailRows = Object.entries(data.details || {})
                .filter(([, v]) => v !== undefined && String(v).trim() !== '')
                .map(([k, v]) => `<p style="margin: 5px 0;"><strong>${this.escapeHtml(k)}:</strong> ${this.escapeHtml(String(v))}</p>`)
                .join('');

            const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937;">
                    <h1 style="color: ${cfg.color}; margin-bottom: 12px;">${cfg.title}</h1>
                    <div style="background-color: ${cfg.bg}; padding: 18px; border-radius: 8px; border: 1px solid ${cfg.border};">
                        <p style="margin: 5px 0;"><strong>Time (CET/CEST):</strong> ${this.escapeHtml(cetTime)}</p>
                        <p style="margin: 5px 0;"><strong>Flow:</strong> ${this.escapeHtml(flowLabel)} (${this.escapeHtml(data.stage)})</p>
                        <p style="margin: 5px 0;"><strong>Summary:</strong> ${this.escapeHtml(data.summary)}</p>
                        <p style="margin: 5px 0;"><strong>Amount:</strong> ${this.escapeHtml(data.amountDisplay)}</p>
                        ${data.customerName ? `<p style="margin: 5px 0;"><strong>Customer Name:</strong> ${this.escapeHtml(data.customerName)}</p>` : ''}
                        ${data.customerEmail ? `<p style="margin: 5px 0;"><strong>Customer Email:</strong> <a href="mailto:${this.escapeHtml(data.customerEmail)}">${this.escapeHtml(data.customerEmail)}</a></p>` : ''}
                        ${data.customerPhone ? `<p style="margin: 5px 0;"><strong>Phone:</strong> ${this.escapeHtml(data.customerPhone)}</p>` : ''}
                        ${data.reference ? `<p style="margin: 5px 0;"><strong>Reference:</strong> <code>${this.escapeHtml(data.reference)}</code></p>` : ''}
                        ${data.stripeId ? `<p style="margin: 5px 0;"><strong>Stripe ID:</strong> <code>${this.escapeHtml(data.stripeId)}</code></p>` : ''}
                        ${detailRows}
                        ${data.errorMessage ? `<p style="margin: 10px 0 0 0; color: #991b1b;"><strong>Error:</strong> ${this.escapeHtml(data.errorMessage)}</p>` : ''}
                    </div>
                    <p style="margin-top: 16px; font-size: 13px; color: #4b5563;">
                        <a href="https://dashboard.stripe.com/payments" style="color: #1d4ed8;">Open Stripe Payments Dashboard</a>
                    </p>
                </div>
            `;

            const info = await this.transporter.sendMail({
                from: process.env.EMAIL_FROM || 'Zagroda Alpakoterapii <jeff@futuresolutionsjf.com>',
                to: getAdminRecipients(),
                subject,
                html,
            });
            console.log(`Purchase attempt alert (${data.stage}) sent:`, info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending purchase attempt alert:', error);
            void logToStef('critical', 'Failed sending purchase attempt alert email', {
                flow: data.flow,
                stage: data.stage,
                reference: data.reference,
                error: error instanceof Error ? error.message : String(error),
            });
            return false;
        }
    }

    /**
     * Send booking confirmation email to the guest
     */
    async sendBookingConfirmationToGuest(data: BookingNotificationData): Promise<boolean> {
        try {
            const subject = `🦙 Booking Confirmation [${data.bookingRef}] — Zagroda Alpakoterapii (${data.checkIn} → ${data.checkOut})`;
            const depositStr = data.paidCurrency !== 'PLN'
                ? `${data.paidDepositDisplay} ${data.paidCurrency} (${data.depositPLN.toFixed(2)} PLN)`
                : `${data.depositPLN.toFixed(2)} PLN`;
            const balanceStr = data.paidCurrency !== 'PLN'
                ? `${data.balanceDisplay} ${data.paidCurrency} (${data.balancePLN.toFixed(2)} PLN)`
                : `${data.balancePLN.toFixed(2)} PLN`;

            const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937;">
                    <h1 style="color: #059669;">Thank you for your reservation! 🦙</h1>
                    <p>Dear ${data.guestName},</p>
                    <p>Your reservation at <strong>Zagroda Alpakoterapii</strong> (Orłowice 24, 59-630 Mirsk, Poland) is confirmed.</p>
                    <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb; margin: 20px 0;">
                        <p><strong>Booking Reference:</strong> ${data.bookingRef}</p>
                        <p><strong>Room:</strong> ${data.roomName}</p>
                        <p><strong>Check-in:</strong> ${data.checkIn} (from 15:00)</p>
                        <p><strong>Check-out:</strong> ${data.checkOut} (until 11:00)</p>
                        <p><strong>Guests:</strong> ${data.adults} adult(s)${data.childrenCount > 0 ? `, ${data.childrenCount} child(ren)` : ''}</p>
                        <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 12px 0;" />
                        <p><strong>Deposit Paid Today:</strong> ${depositStr}</p>
                        <p><strong>Remaining Balance (90%):</strong> ${balanceStr}</p>
                        ${data.specialRequests ? `<p><strong>Special Requests:</strong> ${data.specialRequests}</p>` : ''}
                    </div>
                    <p>If you have any questions before your arrival, please reply to this email or contact us on WhatsApp at <strong>+48 695 545 330</strong>.</p>
                    <p>Warm regards,<br/><strong>Jan &amp; Dorota Fura</strong><br/>Zagroda Alpakoterapii</p>
                </div>
            `;

            const info = await this.transporter.sendMail({
                from: process.env.EMAIL_FROM || 'Zagroda Alpakoterapii <jeff@futuresolutionsjf.com>',
                replyTo: process.env.CONTACT_EMAIL || 'admin@zagrodaalpakoterapii.com',
                to: data.guestEmail,
                subject,
                html,
            });
            console.log('Guest booking confirmation sent:', info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending guest booking confirmation:', error);
            return false;
        }
    }

    /**
     * Send system alert to admin
     */
    async sendAdminAlert(subject: string, message: string): Promise<boolean> {
        try {
            const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #dc2626;">System Alert ⚠️</h1>
                    <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; border: 1px solid #fecaca; color: #991b1b;">
                        <pre style="white-space: pre-wrap; font-family: monospace; font-size: 14px;">${message}</pre>
                    </div>
                </div>
            `;

            const mailOptions = {
                from: process.env.EMAIL_FROM || 'Zagroda Alpakoterapii <jeff@futuresolutionsjf.com>',
                to: getAdminRecipients(),
                subject: `[SYSTEM ALERT] ${subject}`,
                html: html
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Admin alert email sent:', info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending admin alert email:', error);
            void logToStef('critical', 'Failed sending admin system alert email', {
                subject,
                error: error instanceof Error ? error.message : String(error),
            });
            return false;
        }
    }

    /**
     * Get localized email content
     */
    private getEmailContent(data: CertificateEmailData): { subject: string; html: string } {
        if (data.locale === 'pl') {
            return {
                subject: `🦙 Certyfikat Adopcji - ${data.alpacaName}`,
                html: this.getPolishEmailTemplate(data)
            };
        }

        return {
            subject: `🦙 Your Adoption Certificate - ${data.alpacaName}`,
            html: this.getEnglishEmailTemplate(data)
        };
    }

    /**
     * English email template
     */
    private getEnglishEmailTemplate(data: CertificateEmailData): string {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Adoption Certificate</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f0;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f0; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%); padding: 40px; text-align: center; border-radius: 12px 12px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: bold;">🦙 Congratulations!</h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #2C1810; font-size: 24px;">Dear ${data.adopterName},</h2>
                            <p style="margin: 0 0 20px 0; color: #5C4033; font-size: 16px; line-height: 1.6;">
                                Thank you for adopting <strong>${data.alpacaName}</strong>! Your support helps us care for our wonderful alpacas and maintain our farm.
                            </p>
                            <p style="margin: 0 0 20px 0; color: #5C4033; font-size: 16px; line-height: 1.6;">
                                Please find your <strong>official adoption certificate</strong> attached to this email. You can print it, frame it, or share it with your friends and family!
                            </p>
                            
                            <!-- Certificate Note -->
                            <div style="background-color: #FFF8DC; border-left: 4px solid #D4AF37; padding: 15px; margin: 20px 0; border-radius: 4px;">
                                <p style="margin: 0; color: #5C4033; font-size: 14px; line-height: 1.5;">
                                    <strong>📄 Your certificate is attached as a PDF file.</strong><br>
                                    You can download it, print it, and display it proudly!
                                </p>
                            </div>
                            
                            <p style="margin: 20px 0; color: #5C4033; font-size: 16px; line-height: 1.6;">
                                We look forward to welcoming you to the farm to meet ${data.alpacaName} in person!
                            </p>
                        </td>
                    </tr>
                    
                    <!-- CTA Button -->
                    <tr>
                        <td style="padding: 0 40px 40px 40px; text-align: center;">
                            <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'https://zagrodaalpakoterapii.com'}/en/adopt" 
                               style="display: inline-block; background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-size: 16px; font-weight: bold; margin-top: 10px;">
                                Visit Our Farm
                            </a>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f9f9f9; padding: 30px 40px; text-align: center; border-radius: 0 0 12px 12px; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 10px 0; color: #888; font-size: 14px;">
                                With warmest regards,<br>
                                <strong style="color: #5C4033;">Dorota &amp; Jan Fura — Zagroda Alpakoterapii</strong>
                            </p>
                            <p style="margin: 10px 0 0 0; color: #aaa; font-size: 12px;">
                                If you have any questions, please contact us at ${process.env.CONTACT_EMAIL || 'admin@zagrodaalpakoterapii.com'}
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `;
    }

    /**
     * Polish email template
     */
    private getPolishEmailTemplate(data: CertificateEmailData): string {
        return `
<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Twój Certyfikat Adopcji</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f0;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f0; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%); padding: 40px; text-align: center; border-radius: 12px 12px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: bold;">🦙 Gratulacje!</h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #2C1810; font-size: 24px;">Drogi/a ${data.adopterName},</h2>
                            <p style="margin: 0 0 20px 0; color: #5C4033; font-size: 16px; line-height: 1.6;">
                                Dziękujemy za adopcję <strong>${data.alpacaName}</strong>! Twoje wsparcie pomaga nam dbać o nasze wspaniałe alpaki i utrzymywać naszą farmę.
                            </p>
                            <p style="margin: 0 0 20px 0; color: #5C4033; font-size: 16px; line-height: 1.6;">
                                W załączniku znajdziesz <strong>oficjalny certyfikat adopcji</strong>. Możesz go wydrukować, oprawić lub podzielić się nim ze znajomymi i rodziną!
                            </p>
                            
                            <!-- Certificate Note -->
                            <div style="background-color: #FFF8DC; border-left: 4px solid #D4AF37; padding: 15px; margin: 20px 0; border-radius: 4px;">
                                <p style="margin: 0; color: #5C4033; font-size: 14px; line-height: 1.5;">
                                    <strong>📄 Twój certyfikat jest załączony jako plik PDF.</strong><br>
                                    Możesz go pobrać, wydrukować i dumnie wyświetlić!
                                </p>
                            </div>
                            
                            <p style="margin: 20px 0; color: #5C4033; font-size: 16px; line-height: 1.6;">
                                Czekamy na Ciebie na farmie, aby osobiście poznać ${data.alpacaName}!
                            </p>
                        </td>
                    </tr>
                    
                    <!-- CTA Button -->
                    <tr>
                        <td style="padding: 0 40px 40px 40px; text-align: center;">
                            <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'https://zagrodaalpakoterapii.com'}/pl/adopt" 
                               style="display: inline-block; background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-size: 16px; font-weight: bold; margin-top: 10px;">
                                Odwiedź Naszą Farmę
                            </a>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f9f9f9; padding: 30px 40px; text-align: center; border-radius: 0 0 12px 12px; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 10px 0; color: #888; font-size: 14px;">
                                Z serdecznymi pozdrowieniami,<br>
                                <strong style="color: #5C4033;">Dorota i Jan Fura — Zagroda Alpakoterapii</strong>
                            </p>
                            <p style="margin: 10px 0 0 0; color: #aaa; font-size: 12px;">
                                W razie pytań skontaktuj się z nami pod adresem ${process.env.CONTACT_EMAIL || 'admin@zagrodaalpakoterapii.com'}
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `;
    }

    /**
     * Verify SMTP connection
     */
    async verifyConnection(): Promise<boolean> {
        try {
            await this.transporter.verify();
            console.log('SMTP server connection verified');
            return true;
        } catch (error) {
            console.error('SMTP connection verification failed:', error);
            return false;
        }
    }
}

export const emailService = new EmailService();
