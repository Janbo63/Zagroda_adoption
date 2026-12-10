/**
 * Zoho CRM — Booking operations
 * Creates and manages booking records in the custom 'Bookings' module.
 * If the Zoho API name differs (e.g. 'CustomModule5'), update ZOHO_BOOKINGS_MODULE below.
 */

import { zoho } from '@/lib/zoho';
import { findVoucherRecordByCode } from '@/lib/voucher-server';

// Zoho custom module API names — update if different in your setup
const ZOHO_BOOKINGS_MODULE = 'Bookings';
const ZOHO_ROOMS_MODULE = 'Rooms';

export interface BookingGuestDetails {
    name: string;
    email: string;
    phone: string;
    adults: number;
    children: { age: number }[];
    specialRequests?: string;
    nipNumber?: string;
}

export interface CreateBookingDealParams {
    room: { id: string; name: string };
    checkIn: string;   // YYYY-MM-DD
    checkOut: string;  // YYYY-MM-DD
    nights: number;
    guest: BookingGuestDetails;
    depositAmount: number;   // in PLN (not cents)
    balanceAmount: number;   // in PLN
    totalAmount: number;     // in PLN
    currency?: string;
    voucherCode?: string;
    voucherAmount?: number;
    stripeDepositId?: string;
    stripeCustomerId?: string;
    stripePaymentMethodId?: string;
    locale: string;
}

export interface BookingDealResult {
    zohoBookingRef: string;
    zohoDealId: string;
}

export async function createBookingDeal(
    params: CreateBookingDealParams
): Promise<BookingDealResult> {
    const nameParts = params.guest.name.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || firstName;

    // 1. Create or find the guest as a Contact
    const contactId = await zoho.createOrFindContact({
        email: params.guest.email,
        firstName,
        lastName,
        phone: params.guest.phone,
    });

    // 2. Look up the Room record in Zoho
    // The availability API returns Zoho record IDs as room IDs (e.g. '884394000000897001'),
    // so room.id is usually the Zoho Room record ID itself.
    let zohoRoomId: string | null = null;

    // Strategy A: If room.id looks like a Zoho numeric record ID (15+ digits), use it directly
    if (/^\d{15,}$/.test(params.room.id)) {
        zohoRoomId = params.room.id;
        console.log(`[Booking] Room ID is a Zoho record ID, using directly: ${zohoRoomId}`);
    }

    // Strategy B: Search by Beds24_Room_ID (for future Beds24-sourced IDs)
    if (!zohoRoomId) {
        try {
            const roomResult = await zoho.searchRecord(
                ZOHO_ROOMS_MODULE,
                `(Beds24_Room_ID:equals:${params.room.id})`
            );
            zohoRoomId = roomResult?.data?.[0]?.id || null;
        } catch {
            console.warn(`[Booking] Room search by Beds24_Room_ID failed for ${params.room.id}`);
        }
    }

    // Strategy C: Search by room name
    if (!zohoRoomId && params.room.name) {
        try {
            const nameResult = await zoho.searchRecord(
                ZOHO_ROOMS_MODULE,
                `(Name:equals:${params.room.name})`
            );
            zohoRoomId = nameResult?.data?.[0]?.id || null;
            if (zohoRoomId) {
                console.log(`[Booking] Room resolved by name search: "${params.room.name}" → ${zohoRoomId}`);
            }
        } catch {
            console.warn(`[Booking] Room name search also failed for "${params.room.name}"`);
        }
    }

    if (!zohoRoomId) {
        console.error(`[Booking] ⚠️ ROOM NOT FOUND in Zoho! roomId=${params.room.id}, name="${params.room.name}" — booking will be created WITHOUT room link`);
    }

    const childrenSummary = params.guest.children.length > 0
        ? params.guest.children.map((c, i) => `Child ${i + 1}: ${c.age}y`).join(', ')
        : 'No children';

    const bookingData: Record<string, any> = {
        // ─── Fields that ALREADY EXIST in your Bookings module ───
        Check_In: params.checkIn,
        Check_Out: params.checkOut,
        Booking_status: 'Deposit Paid',
        Payment_status: 'Deposit Paid',
        Channel: 'Website',
        Payment_Method: 'Stripe',
        Booking_Notes: params.guest.specialRequests || '',
        Arrival_time: '15:00',
        Email: params.guest.email,
        Number_of_Adults: params.guest.adults,
        Number_of_Children: params.guest.children.length,
        Guest_Ages: childrenSummary,
        Total_Price: params.totalAmount,
        Locale: params.locale,

        // ─── Fields you NEED TO CREATE in Zoho if not present ───
        Nights: params.nights,
        NIP_Number: params.guest.nipNumber || '',
        Deposit_Amount: params.depositAmount,
        Balance_Amount: params.balanceAmount,
        Booking_Currency: params.currency || 'PLN',
        Stripe_Deposit_ID: params.stripeDepositId,
        Stripe_Customer_ID: params.stripeCustomerId,
        Stripe_Payment_Method_ID: params.stripePaymentMethodId,
    };

    // Link to Room record if found
    if (zohoRoomId) {
        bookingData.Room = zohoRoomId;
    }

    if (params.voucherCode) {
        bookingData.Voucher_code = params.voucherCode;
        bookingData.Discount_amount = params.voucherAmount || 0;
    }

    if (contactId) {
        bookingData.Guest = contactId;
    }

    const result = await zoho.createRecord(ZOHO_BOOKINGS_MODULE, bookingData);
    const dealId = result?.data?.[0]?.details?.id;

    if (!dealId) {
        throw new Error('Failed to create Zoho booking record — no ID returned');
    }

    // Zoho Deal Name is used as the booking ref (Zoho auto-generates or we set it)
    // We use dealId as fallback ref if no formatted ref available
    const zohoBookingRef = result?.data?.[0]?.details?.name || `ZAP-${dealId.slice(-6)}`;

    return { zohoBookingRef, zohoDealId: dealId };
}

export async function updateBookingStatus(
    bookingId: string,
    status: 'Deposit Paid' | 'Balance Pending' | 'Fully Paid' | 'Payment Failed' | 'Cancelled',
    extraFields?: Record<string, any>
): Promise<void> {
    await zoho.updateRecord(ZOHO_BOOKINGS_MODULE, bookingId, {
        Booking_status: status,
        ...(extraFields || {}),
    });
}

export async function redeemVoucherInZoho(
    voucherCode: string,
    zohoDealId: string
): Promise<void> {
    const voucher = await findVoucherRecordByCode(voucherCode);
    if (!voucher) {
        console.warn(`Voucher ${voucherCode} not found in Zoho — skipping redemption`);
        return;
    }

    const nextUsedCount = (Number(voucher.Used_Count) || 0) + 1;
    const maxUses = Number(voucher.Max_Uses);
    const exhausted = !Number.isFinite(maxUses) || maxUses <= 0 || nextUsedCount >= maxUses;
    const redeemedDate = new Date().toISOString().split('T')[0];
    const redemptionNote = `[Redeemed ${redeemedDate} | Booking ${zohoDealId}]`;
    const existingDesc = typeof voucher.Description === 'string' ? voucher.Description.trim() : '';
    const updatedDesc = existingDesc ? `${existingDesc}\n${redemptionNote}` : redemptionNote;

    await zoho.updateRecord('Vouchers', voucher.id, {
        Status: exhausted ? 'Used' : 'Active',
        Used_Count: nextUsedCount,
        Description: updatedDesc,
    });
}
