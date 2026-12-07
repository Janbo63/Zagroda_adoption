/**
 * POST /api/booking/voucher
 * Validates a voucher code against Zoho CRM Vouchers module.
 * Returns discount type and value, or an error if invalid/expired.
 */

import { NextResponse } from 'next/server';
import { validateVoucherCode } from '@/lib/voucher-server';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        let code = '';
        try {
            const body = await req.json();
            code = body?.code || '';
        } catch {
            return NextResponse.json({ valid: false, error: 'Invalid request body' }, { status: 400 });
        }

        const result = await validateVoucherCode(code);
        const { status, ...payload } = result;
        return NextResponse.json(payload, { status: status ?? 200 });
    } catch (err: any) {
        console.error('[Voucher Validate] Error:', err);
        return NextResponse.json({ valid: false, error: 'Unable to validate voucher' }, { status: 500 });
    }
}
