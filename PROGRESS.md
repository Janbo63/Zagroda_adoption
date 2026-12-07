---
project: zagroda-website
sub_business: "3. Zagroda Alpakoterapii (10,000 PLN/mo Target)"
project_type: Product
stage: Build
status: yellow
owner: Robin
goal: "Drive 10,000 PLN/mo net farm income for Dorota Fura via direct bookings, Living Website monthly bulletin (Pilot #1), Slow-Tourism PR, Corporate Staycations (ex-AlpAIka), vouchers, and alpaca adoptions"
last_updated: 2026-12-07
last_conversation_id: 722a98f7-ddbc-4b7e-bf4b-94b0611445e8
last_action: "2026-12-07 — [GREEN live] Deployed P0 containment (ad5acdb) to Hostinger (zagroda_adoption-web-1) & verified live: /pl/admin/campaigns (403), /autumn-ad-preview.html (403), /api/test-voucher (403), /api/certificates/generate-certificate (401), /pl/vouchers (200, GA4+Meta Pixel+single DOM), /pl/api/vouchers/purchase invalid amount (400), /api/booking/intent inverted dates (400) & bad room (409). [GREEN] Completed RODO Art. 32-33 triage across 275,381 Caddy log records (2026-01-11..2026-12-07): 0 hits on RCE/cert/test-voucher routes, no Art. 33 breach trigger. [GREEN staged] Staged Thu 10.12 launch pack (docs/campaigns/w50-xmas-ferie-launch-pack-2026-12-10.md + 2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt); D3.4 Corporate Staycations untouched. [YELLOW] Uncovered 2 live pre-launch blockers: Jan/Feb 2027 Ferie dates return availableRooms:[] in Beds25, and Zoho Vouchers search on Voucher_Code throws 400 INVALID_QUERY (500 on /api/booking/intent with voucherCode)."
next_action: "Before Thu 10.12: (1) Jan rotates Hostinger .env secrets (STRIPE_SECRET_KEY, SMTP_PASS, HOSTINGER_WEBHOOK_SECRET, optional ADMIN_ACCESS_TOKEN) & verifies live /pl/vouchers Stripe Checkout; (2) Jan opens/prices Jan-Feb 2027 Ferie dates in Beds25/IzeraJizera; (3) Robin fixes Zoho Vouchers searchable field lookup in lib/voucher-server.ts & lib/zoho-booking.ts. Thu 10.12: Launch Option 2A Meta (15 PLN/d WA + 15 PLN/d /pl/vouchers, 150 PLN kill-switch) + vetted #1-#20 past-guest wave + COM-05 TVP3 follow-up with Dorota Fura."
next_owner: Jan + Dorota Fura + Robin
next_due: 2026-12-10
waiting_on: "Jan Hostinger .env secret rotation, Beds25 Jan/Feb 2027 Ferie calendar opening, and Robin Zoho Voucher_Code lookup fix ahead of Thu 10.12 launch"
live_url: https://zagrodaalpakoterapii.com
---

# Zagroda Alpakoterapii Hub — Progress Hand-off

> **Single Consolidated Workspace (25 Oct 2026):** All Zagroda work—Website, Living Bulletin (Pilot #1), Slow-Tourism PR & Marketing (`F:\Git Hub Projects\marketing` docs), and Corporate Mid-Week Staycations (`Family Staycation` / `AlpAIka`)—is now managed from this single project hub. `Beds25` runs silently as a background maintenance pipe.

## Current State & Active Workstreams
1. **Website, Security Containment & Living Bulletin (`zagrodaalpakoterapii.com`):**
   - **[GREEN live]** Production on Hostinger (`46.202.129.30`, Docker Compose `zagroda_adoption-web-1` host port `3001 → 3000`, commit `ad5acdb`). P0 containment deployed & verified (`403`/`401` fail-closed on `/admin/*`, `*.html`, `/api/test-voucher`, `/api/certificates/generate-certificate`; `/pl/vouchers` `200` with GA4 + Meta Pixel; `/api/booking/intent` server-side date/room/pricing enforcement).
   - **[GREEN]** RODO Art. 32–33 log triage (`2026-01-11 → 2026-12-07`, `275,381` Caddy records + Docker + PM2): `0` hits on `/admin/campaigns`, `/api/certificates/generate-certificate`, or `/api/test-voucher`; container runtime clean; no Art. 33 breach notification triggered.
   - **[YELLOW — Newly Discovered Live Blockers (`2026-12-07`)]:**
     - `2027-01-11`, `2027-01-18`, and `2027-02-01` return `availableRooms: []` from `/api/booking/availability` (Dec `2026-12-14..16` has all 3 rooms open). Open Jan–Feb 2027 rates/dates in Beds25/IzeraJizera before promoting direct Ferie bookings.
     - `/api/booking/intent` with a non-seasonal `voucherCode` returns HTTP `500` because Zoho CRM rejects `(Voucher_Code:equals:...)` with `400 INVALID_QUERY: the field is not available for search` (`lib/voucher-server.ts` / `lib/zoho-booking.ts:181`, while `lib/zoho.ts:264` stores voucher codes in `Description`).
2. **Thu 10.12 Christmas Voucher + Jan/Feb Ferie Launch & Slow-Tourism PR (`D3.1` / `D3.2`):**
   - **[GREEN staged]** Refreshed W50 launch pack staged at [`docs/campaigns/w50-xmas-ferie-launch-pack-2026-12-10.md`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/docs/campaigns/w50-xmas-ferie-launch-pack-2026-12-10.md) (Option 2A Meta `15 PLN/d` WA + `15 PLN/d` `/pl/vouchers`, `75 PLN` mid-gate, `150 PLN` hard kill-switch; vetted `#1–#20` past-guest wave) and refreshed `COM-05` TVP3 Wrocław follow-up at [`docs/campaigns/drafts/2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/docs/campaigns/drafts/2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt).
3. **Corporate Mid-Week Staycations (`D3.4`):**
   - Untouched in W50 per scope lock (Target: 4 mid-week Mon–Thu stays / wellness voucher bundles @ `2,500 PLN` = `10,000 PLN`).

## Definition of Done & Security / Ops Gaps
- **Hostinger `.env` Secret Rotation (`[YELLOW]`):** `HOSTINGER_WEBHOOK_SECRET`, `ADMIN_ACCESS_TOKEN`, `INTERNAL_API_SECRET`, and `CRON_SECRET` are not yet set on Hostinger; `STRIPE_SECRET_KEY` and `SMTP_PASS` rotation checklist delivered to Jan.
- **Caddy Log Rotation Note:** `/var/log/caddy/live-access.log` is `0` bytes while Caddy writes to `live-access.log.1` (`46 MB`) — queue `caddy reload`/logrotate `copytruncate` fix later.
- **CI / Ops Gaps:** Add CI gate (`lint` + `typecheck` + `build`), `/api/health`, shared `stef-logger`, and fix pre-existing `lint`/`tsc` errors + `MISSING_MESSAGE: home.bookStay (cs)` / `home.planVisit (cs)`.

## Next Actions
1. **Jan (Before Thu 10.12):** Rotate Hostinger `.env` secrets (`STRIPE_SECRET_KEY`, `SMTP_PASS`, `HOSTINGER_WEBHOOK_SECRET`, optional `ADMIN_ACCESS_TOKEN`), test one `/pl/vouchers` Stripe Checkout redirect, and open Jan–Feb 2027 Ferie dates/rates in Beds25/IzeraJizera.
2. **Robin (Before Thu 10.12):** Fix Zoho `Vouchers` searchable field lookup in `lib/voucher-server.ts` and `lib/zoho-booking.ts` so redeemed voucher codes do not throw `INVALID_QUERY` (`500`).
3. **Jan & Dorota Fura (Thu 10.12):** Launch Option 2A Meta (`150 PLN` kill-switch), send vetted `#1–#20` past-guest wave, and confirm filming dates to dispatch `COM-05` TVP3 Wrocław follow-up.
