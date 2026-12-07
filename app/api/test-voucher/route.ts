import { NextResponse } from 'next/server';
import { voucherGenerator } from '@/lib/voucher-generator';
import { emailService } from '@/lib/email-service';
import { generateVoucherCode } from '@/lib/voucher-utils';

export async function GET(request: Request) {
    try {
        if (process.env.NODE_ENV === 'production') {
            return NextResponse.json({ error: 'Disabled in production' }, { status: 403 });
        }

        const expected = process.env.ADMIN_ACCESS_TOKEN;
        const headerToken = request.headers.get('x-admin-secret');
        if (!expected || headerToken !== expected) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const code = generateVoucherCode();
        const expiryDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        console.log('Generating test voucher...');

        const { filePath, fileName } = await voucherGenerator.generateVoucher({
            code: code,
            amount: 5000, // 50.00
            currency: 'EUR',
            buyerName: 'Test Buyer',
            recipientName: 'Test Recipient',
            personalMessage: 'Happy Birthday! This is a test voucher.',
            expiryDate: expiryDate
        });

        console.log('Voucher generated at:', filePath);

        console.log('Sending email...');
        const emailSent = await emailService.sendVoucherToAdmin({
            adminEmail: 'info@zagrodaalpakoterapii.com', // Override with env var if needed, or matches default
            voucherCode: code,
            amount: 5000,
            currency: 'EUR',
            buyerName: 'Test Buyer',
            buyerEmail: 'test.buyer@example.com',
            pdfPath: filePath
        });

        return NextResponse.json({
            success: true,
            message: 'Voucher generated and email attempt made',
            voucherCode: code,
            emailSent: emailSent,
            filePath: filePath,
            publicUrl: `/_next/static/vouchers/${fileName}` // Not actually served there unless in public, but the file is in public/vouchers
        });
    } catch (error: any) {
        console.error('Test Voucher Error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
