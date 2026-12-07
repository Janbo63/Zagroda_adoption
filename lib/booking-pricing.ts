import { convertFromPLN, type Currency } from '@/lib/currency';

export interface VoucherDiscountInput {
    discountType: 'PERCENT' | 'FIXED';
    discountValue: number;
}

export interface ComputedBookingPricing {
    originalPLNTotal: number;
    displayTotal: number;
    voucherAmount: number;
    totalAmount: number;
    depositAmount: number;
    balanceAmount: number;
}

export function computeBookingPricing(params: {
    plnTotal: number;
    currency: Currency;
    voucher?: VoucherDiscountInput | null;
}): ComputedBookingPricing {
    const { plnTotal, currency, voucher } = params;
    const displayTotal = convertFromPLN(plnTotal, currency);

    let discountAmount = 0;
    if (voucher && Number.isFinite(voucher.discountValue) && voucher.discountValue > 0) {
        if (voucher.discountType === 'PERCENT') {
            discountAmount = Math.round((displayTotal * voucher.discountValue) / 100);
        } else {
            discountAmount = convertFromPLN(voucher.discountValue, currency);
        }
    }

    discountAmount = Math.max(0, Math.min(displayTotal, discountAmount));
    const discountedTotal = Math.max(0, displayTotal - discountAmount);
    const depositAmount = Math.round(discountedTotal * 0.1);
    const balanceAmount = discountedTotal - depositAmount;

    return {
        originalPLNTotal: plnTotal,
        displayTotal,
        voucherAmount: discountAmount,
        totalAmount: discountedTotal,
        depositAmount,
        balanceAmount,
    };
}
