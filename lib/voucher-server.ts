import { zoho } from '@/lib/zoho';
import { convertToPLN, SUPPORTED_CURRENCIES, type Currency } from '@/lib/currency';

export interface VoucherValidationResult {
    valid: boolean;
    code?: string;
    discountType?: 'PERCENT' | 'FIXED';
    discountValue?: number;
    description?: string;
    error?: string;
    status?: number;
}

export interface ZohoVoucherRecord {
    id: string;
    Name?: string;
    Voucher_Name?: string;
    Status?: string;
    Description?: string | null;
    Discount_Type?: string | null;
    Discount_Value?: number | string | null;
    Discount_Currency?: string | null;
    Expiration_Date?: string | null;
    Valid_From?: string | null;
    Valid_To?: string | null;
    Max_Uses?: number | string | null;
    Used_Count?: number | string | null;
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

const SAFE_VOUCHER_CODE_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{1,63}$/;

function escapeRegex(input: string): string {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function findVoucherRecordByCode(rawCode: string): Promise<ZohoVoucherRecord | null> {
    const rawTrimmed = typeof rawCode === 'string' ? rawCode.trim() : '';
    if (!rawTrimmed || !SAFE_VOUCHER_CODE_RE.test(rawTrimmed)) {
        return null;
    }

    const normalised = rawTrimmed.toUpperCase();

    // 1. Primary searchable autonumber field: Name (labeled "Voucher Code" in Zoho CRM)
    const byName = await zoho.searchRecord('Vouchers', `(Name:equals:${normalised})`);
    if (byName?.data?.length) {
        return byName.data[0] as ZohoVoucherRecord;
    }

    // 2. Custom searchable text field: Voucher_Name
    const byVoucherNameUpper = await zoho.searchRecord('Vouchers', `(Voucher_Name:equals:${normalised})`);
    if (byVoucherNameUpper?.data?.length) {
        return byVoucherNameUpper.data[0] as ZohoVoucherRecord;
    }
    if (rawTrimmed !== normalised) {
        const byVoucherNameRaw = await zoho.searchRecord('Vouchers', `(Voucher_Name:equals:${rawTrimmed})`);
        if (byVoucherNameRaw?.data?.length) {
            return byVoucherNameRaw.data[0] as ZohoVoucherRecord;
        }
    }

    // 3. Legacy fallback for pre-fix Stripe vouchers stored only inside Description ("Voucher Code: ALPACA-XXXXXX")
    try {
        const recent = await zoho.request(
            'Vouchers?fields=Name,Voucher_Name,Status,Description,Discount_Type,Discount_Value,Discount_Currency,Expiration_Date,Valid_From,Valid_To,Max_Uses,Used_Count&per_page=200&sort_by=Created_Time&sort_order=desc'
        );
        const tokenRe = new RegExp(`Voucher\\s+Code\\s*:\\s*${escapeRegex(normalised)}(?:$|\\s|[|,;])`, 'i');
        const matched = (recent?.data || []).find(
            (record: ZohoVoucherRecord) => typeof record.Description === 'string' && tokenRe.test(record.Description)
        );
        if (matched) {
            return matched as ZohoVoucherRecord;
        }
    } catch (err) {
        console.warn('[Voucher] Legacy Description fallback lookup failed:', err);
    }

    return null;
}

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

    const voucher = await findVoucherRecordByCode(rawTrimmed);
    if (!voucher) {
        return { valid: false, code: normalised, error: 'Voucher code not found', status: 200 };
    }

    if (voucher.Status !== 'Active') {
        return {
            valid: false,
            code: normalised,
            error:
                voucher.Status === 'Used' || voucher.Status === 'Redeemed'
                    ? 'This voucher has already been used'
                    : 'This voucher is no longer valid',
            status: 200,
        };
    }

    const maxUses = Number(voucher.Max_Uses);
    const usedCount = Number(voucher.Used_Count) || 0;
    if (Number.isFinite(maxUses) && maxUses > 0 && usedCount >= maxUses) {
        return {
            valid: false,
            code: normalised,
            error: 'This voucher has already been used',
            status: 200,
        };
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    if (voucher.Valid_From) {
        const validFromIso = String(voucher.Valid_From).slice(0, 10);
        if (validFromIso && todayIso < validFromIso) {
            return { valid: false, code: normalised, error: 'This voucher is not valid yet', status: 200 };
        }
    }

    const expiryIso = voucher.Expiration_Date || voucher.Valid_To;
    if (expiryIso) {
        const expiryDateOnly = String(expiryIso).slice(0, 10);
        if (expiryDateOnly && todayIso > expiryDateOnly) {
            return { valid: false, code: normalised, error: 'This voucher has expired', status: 200 };
        }
    }

    const discountType: 'PERCENT' | 'FIXED' = String(voucher.Discount_Type || '')
        .trim()
        .toLowerCase()
        .startsWith('percent')
        ? 'PERCENT'
        : 'FIXED';

    const rawValue = Number(voucher.Discount_Value) || 0;
    if (rawValue <= 0) {
        return {
            valid: false,
            code: normalised,
            error: 'This voucher has no discount value configured',
            status: 200,
        };
    }

    let discountValue = rawValue;
    if (discountType === 'FIXED' && voucher.Discount_Currency) {
        const rawCurr = String(voucher.Discount_Currency).trim().toUpperCase();
        if (rawCurr !== 'PLN' && (SUPPORTED_CURRENCIES as readonly string[]).includes(rawCurr)) {
            discountValue = convertToPLN(rawValue, rawCurr as Currency);
        }
    }

    return {
        valid: true,
        code: normalised,
        discountType,
        discountValue,
        description: voucher.Description || '',
    };
}
