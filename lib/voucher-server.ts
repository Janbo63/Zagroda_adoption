import { zoho } from '@/lib/zoho';

export interface VoucherValidationResult {
    valid: boolean;
    code?: string;
    discountType?: 'PERCENT' | 'FIXED';
    discountValue?: number;
    description?: string;
    error?: string;
    status?: number;
}

const SEASONAL_ALIASES = new Set([
    'AUTUMN2026',
    'AUTUMN-2026',
    'AUTUMN',
    'PODZIM2026',
    'PODZIM-2026',
    'PODZIM',
    'AUGUST2026',
    'ALPACA-1003',
    'ALPACA1003',
]);

export async function validateVoucherCode(rawCode: unknown): Promise<VoucherValidationResult> {
    if (!rawCode || typeof rawCode !== 'string' || !rawCode.trim()) {
        return { valid: false, error: 'No voucher code provided', status: 400 };
    }

    const rawTrimmed = rawCode.trim();
    const normalised = rawTrimmed.toUpperCase();

    if (SEASONAL_ALIASES.has(normalised)) {
        return {
            valid: true,
            code: 'Autumn2026',
            discountType: 'PERCENT',
            discountValue: 10,
            description: 'Autumn 2026 Promo (10% off September & October bookings)',
        };
    }

    let result = await zoho.searchRecord('Vouchers', `(Voucher_Code:equals:${normalised})`);
    if (!result?.data?.length) {
        try {
            result = await zoho.searchRecord('Vouchers', `(Name:equals:${rawTrimmed})`);
        } catch {}
    }
    if (!result?.data?.length) {
        try {
            result = await zoho.searchRecord('Vouchers', `(Voucher_Name:equals:${rawTrimmed})`);
        } catch {}
    }

    const voucher = result?.data?.[0];
    if (!voucher) {
        return { valid: false, code: normalised, error: 'Voucher code not found', status: 200 };
    }

    if (voucher.Status !== 'Active') {
        return {
            valid: false,
            code: normalised,
            error: voucher.Status === 'Redeemed' ? 'This voucher has already been used' : 'This voucher is no longer valid',
            status: 200,
        };
    }

    if (voucher.Expiration_Date) {
        const expiry = new Date(voucher.Expiration_Date);
        if (expiry < new Date()) {
            return { valid: false, code: normalised, error: 'This voucher has expired', status: 200 };
        }
    }

    return {
        valid: true,
        code: normalised,
        discountType: (voucher.Discount_Type as 'PERCENT' | 'FIXED') || 'FIXED',
        discountValue: Number(voucher.Discount_Value) || 0,
        description: voucher.Description || '',
    };
}
