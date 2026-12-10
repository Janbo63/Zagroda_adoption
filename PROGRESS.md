---
project: zagroda-website
sub_business: "3. Zagroda Alpakoterapii (10,000 PLN/mo Target)"
project_type: Product
stage: Build
status: yellow
owner: Robin
goal: "Drive 10,000 PLN/mo net farm income for Dorota Fura via direct bookings, Living Website monthly bulletin (Pilot #1), Slow-Tourism PR, Corporate Staycations (ex-AlpAIka), vouchers, and alpaca adoptions"
last_updated: 2026-12-10
last_conversation_id: 34315dfb-24c9-457e-b768-cc49f6d72d70
last_action: "2026-12-10 — [GREEN live] Fixed Zoho Vouchers searchable-field lookup, sync, and redemption (commit 4a8c297: Name + Voucher_Name + legacy Description fallback, Status=Used/Used_Count/Description audit note, Discount_Type Percentage/Fixed Amount + Discount_Currency EUR->PLN normalization, zero Voucher_Code queries); verified 10/10 unit tests (scripts/test-booking-pricing.mjs + scripts/test-voucher-lookup.mjs), 0 tsc errors in touched files, npm run build exit 0, and live Hostinger verification (/api/booking/voucher NONEXISTENT-W50-TEST -> 200 valid:false, ALPACA-1000 -> 200 real Zoho Name hit with no discount value, /api/booking/intent with bad voucherCode -> 400 instead of 500, /pl/vouchers -> 200 GA4+Pixel+single DOM). [YELLOW] Checked live Jan-Feb 2027 Ferie availability: Z1 (Garden Room) & Z2 (Jungle Room) are open (660 PLN/2 nights on 2027-01-11..13, 2027-02-01..03, 2027-02-15..17; Z2 open on 2027-01-18..20), while Z3 (Forest Apartment) is still blocked by openToChannelsUntil=2026-12-17 in IzeraJizera. D3.4 Corporate Staycations untouched."
next_action: "Today (Thu 2026-12-10): (1) Jan rotates Hostinger .env secrets (STRIPE_SECRET_KEY, SMTP_PASS, HOSTINGER_WEBHOOK_SECRET, optional ADMIN_ACCESS_TOKEN), recreates Docker web container, and verifies one live /pl/vouchers Stripe Checkout redirect + voucherCode booking check; (2) Jan unlocks Z3 (Forest Apartment) openToChannelsUntil in IzeraJizera for Jan-Feb 2027 Ferie (Z1 & Z2 already live); (3) Jan & Dorota Fura launch docs/campaigns/w50-xmas-ferie-launch-pack-2026-12-10.md (Option 2A Meta 15 PLN/d WA + 15 PLN/d /pl/vouchers with 150 PLN kill-switch, vetted #1-#20 past-guest wave, and COM-05 TVP3 follow-up once filming dates confirmed). Keep D3.4 Corporate Staycations untouched."
next_owner: Jan + Dorota Fura
next_due: 2026-12-10
waiting_on: "Jan Hostinger .env secret rotation + live /pl/vouchers Checkout check, IzeraJizera Z3 openToChannelsUntil unlock for Jan-Feb 2027 Ferie, and Jan + Dorota Fura W50 launch execution (Meta Option 2A + #1-#20 wave + COM-05 TVP3)"
live_url: https://zagrodaalpakoterapii.com
---

# Zagroda Alpakoterapii Hub — Progress Hand-off

> **Single Consolidated Workspace (25 Oct 2026):** All Zagroda work—Website, Living Bulletin (Pilot #1), Slow-Tourism PR & Marketing (`F:\Git Hub Projects\marketing` docs), and Corporate Mid-Week Staycations (`Family Staycation` / `AlpAIka`)—is now managed from this single project hub. `Beds25` has been retired on Hostinger (`HTTP 410`).

## Current State & Active Workstreams
1. **Website, Security Containment & Voucher Lookup (`zagrodaalpakoterapii.com`):**
   - **[GREEN live]** Production on Hostinger (`46.202.129.30`, Docker Compose `zagroda_adoption-web-1` host port `3001 → 3000`, commit `4a8c297`).
   - **[GREEN live]** Fixed Zoho `Vouchers` lookup/sync/redemption in [`lib/voucher-server.ts`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/lib/voucher-server.ts), [`lib/zoho-booking.ts`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/lib/zoho-booking.ts), and [`lib/zoho.ts`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/lib/zoho.ts) against the live Zoho CRM `Vouchers` schema (`Name`, `Voucher_Name`, `Description` fallback, `Status: Active/Used/Expired`, `Discount_Type: Percentage/Fixed Amount`, `Discount_Currency` EUR→PLN normalization, `Used_Count`/`Max_Uses`). Verified locally (`10/10` unit tests in `scripts/test-booking-pricing.mjs` + `scripts/test-voucher-lookup.mjs`, `0` `tsc` errors in touched files, `npm run build` exit `0`) and live (`/api/booking/voucher` `NONEXISTENT-W50-TEST` → `200 valid:false`, `ALPACA-1000` → `200` real Zoho record hit, `/api/booking/intent` with invalid `voucherCode` → `400`, `/pl/vouchers` → `200` with GA4 + Meta Pixel + single DOM).
   - **[YELLOW — Jan–Feb 2027 Ferie Room Coverage (`2026-12-10`)]:**
     - Live `/api/booking/availability` shows **Z1 (`Garden Room`, `884394000000894006`)** and **Z2 (`Jungle Room`, `884394000000897001`)** open at `660 PLN` (`2` nights) for `2027-01-11..13`, `2027-02-01..03`, and `2027-02-15..17` (and Z2 open for `2027-01-18..20`).
     - **Z3 (`Forest Apartment`, `884394000000896001`)** is still omitted for Jan–Feb 2027 because `openToChannelsUntil` in `IzeraJizera` remains `2026-12-17` (whereas `2026-12-14..16` returns all 3 rooms: `Garden 560`, `Jungle 560`, `Forest 680`). Unlock Z3 in `IzeraJizera` to make all 3 rooms bookable online for Ferie.
   - **[GREEN]** P0 containment (`ad5acdb`) & RODO Art. 32–33 log triage (`275,381` Caddy records): `0` hits on removed/locked admin routes; no Art. 33 breach trigger.
2. **Thu 10.12 Christmas Voucher + Jan/Feb Ferie Launch & Slow-Tourism PR (`D3.1` / `D3.2`):**
   - **[GREEN staged]** W50 launch pack at [`docs/campaigns/w50-xmas-ferie-launch-pack-2026-12-10.md`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/docs/campaigns/w50-xmas-ferie-launch-pack-2026-12-10.md) (Option 2A Meta `15 PLN/d` WA + `15 PLN/d` `/pl/vouchers`, `75 PLN` mid-gate, `150 PLN` hard kill-switch; vetted `#1–#20` past-guest wave) and `COM-05` TVP3 Wrocław follow-up at [`docs/campaigns/drafts/2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/docs/campaigns/drafts/2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt).
3. **Corporate Mid-Week Staycations (`D3.4`):**
   - Untouched in W50 per scope lock (Target: 4 mid-week Mon–Thu stays / wellness voucher bundles @ `2,500 PLN` = `10,000 PLN`).

## Definition of Done & Security / Ops Gaps
- **Hostinger `.env` Secret Rotation (`[YELLOW]`):** `STRIPE_SECRET_KEY`, `SMTP_PASS`, `HOSTINGER_WEBHOOK_SECRET`, and optional `ADMIN_ACCESS_TOKEN` / `INTERNAL_API_SECRET` / `CRON_SECRET` still await Jan's rotation on `/var/www/Zagroda_adoption/.env` (`46.202.129.30`).
- **Caddy Log Rotation Note:** `/var/log/caddy/live-access.log` is `0` bytes while Caddy writes to `live-access.log.1` (`46 MB`) — queue `caddy reload`/logrotate `copytruncate` fix later.
- **CI / Ops Gaps:** Add CI gate (`lint` + `typecheck` + `test` + `build`), `/api/health`, shared `stef-logger`, and fix pre-existing `lint`/`tsc` errors (unused Prisma admin pages, `gtag`/`fbq` globals, untracked `src/components/LivingShopWindow.tsx`) + `MISSING_MESSAGE: home.bookStay (cs)` / `home.planVisit (cs)`.

## Next Actions
1. **Jan (Today Thu 10.12 — Pre-Ads Gate):** Rotate Hostinger `.env` secrets (`STRIPE_SECRET_KEY`, `SMTP_PASS`, `HOSTINGER_WEBHOOK_SECRET`, optional `ADMIN_ACCESS_TOKEN`), recreate container (`docker compose up -d --force-recreate`), and verify one live `/pl/vouchers` Stripe Checkout redirect + `/pl/stay` `voucherCode` check.
2. **Jan (Today Thu 10.12 — Z3 Unlock):** Extend Z3 (`Forest Apartment`) `openToChannelsUntil` in `IzeraJizera` into 2027, then confirm Z1, Z2, and Z3 all return in `/api/booking/availability` for Jan–Feb 2027 Ferie.
3. **Jan & Dorota Fura (Today Thu 10.12 — Launch):** Launch Option 2A Meta (`150 PLN` kill-switch), send vetted `#1–#20` past-guest wave (`#1–#16` direct Email/WA, `#17–#20` Booking.com Extranet Inbox only), and confirm `10–23.12` / January filming dates to dispatch `COM-05` TVP3 Wrocław follow-up.
