---
project: zagroda-website
sub_business: "3. Zagroda Alpakoterapii (10,000 PLN/mo Target)"
project_type: Product
stage: Build
status: yellow
owner: Robin
goal: "Drive 10,000 PLN/mo net farm income for Dorota Fura via direct bookings, Living Website monthly bulletin (Pilot #1), Slow-Tourism PR, Corporate Staycations (ex-AlpAIka), vouchers, and alpaca adoptions"
last_updated: 2026-12-17
last_conversation_id: baac4088-6fd4-45b1-9486-a59837cb49a6
last_action: "2026-12-17 — Fixed live email bounce + pdfkit Docker crash + broken certificate mockup caught by live Teddy Gold adoption (999 PLN paid via /pl/adopt/success): replaced dead info@zagrodaalpakoterapii.com fallbacks and Hostinger .env CONTACT_EMAIL/ADMIN_EMAIL with verified admin@zagrodaalpakoterapii.com + janskifura@gmail.com,dordafura@gmail.com; bundled DejaVuSans*.ttf fonts in public/fonts/, added serverComponentsExternalPackages: ['pdfkit'] + Dockerfile permissions; redesigned CertificateGenerator as clean print-ready A4 vector PDF with circular real alpaca portraits (Alpacas/*.jpg); fixed VoucherGenerator message overlap; 12/12 unit tests + visual PNG checks + npm run build green. Staged Ewelina Chilmon Teddy Gold certificate preview & draft for Jan review (unsent)."
next_action: "Dorota/Jan to forward the 3-page Patryk Szarejko Teddy Gold pack (Certyfikat-Adopcji-Teddy-PatrykSzarejko.pdf + Teddy.jpg) to ewelinachilmon@wp.pl; implement EVO-006 4-Layer Money-Path QA Gate + optional Gift/Recipient Name (recipientName) field on /adopt checkout + mirror 3-page luxury green-and-gold certificate+benefits PDF style in CertificateGenerator; check Dec 12 voucher ALPACA-V2XFL8 PDF delivery; launch W51 Christmas Voucher + Jan-Feb 2027 Ferie campaign with Dorota Fura."
next_owner: Jan + Dorota Fura
next_due: 2026-12-18
waiting_on: "Dorota/Jan forward of 3-page Patryk Szarejko pack + Ewelina stay/shipping details; EVO-006 Money-Path QA Gate + /adopt recipientName + 3-page CertificateGenerator style; ALPACA-V2XFL8 delivery check; Jan + Dorota Fura W51 campaign launch"
live_url: https://zagrodaalpakoterapii.com
---

# Zagroda Alpakoterapii Hub — Progress Hand-off

> **Single Consolidated Workspace (25 Oct 2026):** All Zagroda work—Website, Living Bulletin (Pilot #1), Slow-Tourism PR & Marketing (`F:\Git Hub Projects\marketing` docs), and Corporate Mid-Week Staycations (`Family Staycation` / `AlpAIka`)—is now managed from this single project hub. `Beds25` has been retired on Hostinger (`HTTP 410`).

## Current State & Active Workstreams
1. **Website, Security Containment & Voucher Lookup (`zagrodaalpakoterapii.com`):**
   - **[GREEN live]** Production on Hostinger (`46.202.129.30`, Docker Compose `zagroda_adoption-web-1` host port `3001 → 3000`, commit `9ed208b`).
   - **[GREEN live (`2026-12-16`)]** Replaced the AI winter-barn illustration (`330,310 B`) and festive garland/emoji frame in [`SeasonalPromoCard.tsx`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/components/SeasonalPromoCard.tsx) and [`ActivitiesContent.tsx`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/components/ActivitiesContent.tsx) with the real Facebook barn video [`public/videos/winter-barn.mp4`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/public/videos/winter-barn.mp4) (`3,229,902 B` from `20261123_163128.mp4`) and real extracted frame poster [`public/images/activities/winter-barn.jpg`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/public/images/activities/winter-barn.jpg) (`169,338 B`, also propagated to `/adopt`, `/jesien`, and `public/agent-catalog.json`). Verified `0` `tsc` errors in touched files, `npm run build` exit `0`, GitHub Actions run `49894343864` `success`, and live `HTTP 200` on video, poster, `/pl`, and `/pl/activities`.
   - **[GREEN live (`2026-12-10`)]** Fixed Zoho `Vouchers` lookup/sync/redemption in [`lib/voucher-server.ts`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/lib/voucher-server.ts), [`lib/zoho-booking.ts`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/lib/zoho-booking.ts), and [`lib/zoho.ts`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/lib/zoho.ts) (`4a8c297`, `10/10` unit tests).
   - **[YELLOW — Jan–Feb 2027 Ferie Room Coverage (`2026-12-14` check)]:**
     - Live `/api/booking/availability` shows **Z1 (`Garden Room`)** and **Z2 (`Jungle Room`)** open at `660 PLN` (`2` nights) for `2027-01-11..13`, `2027-02-01..03`, and `2027-02-15..17` (and Z2 open for `2027-01-18..20`).
     - **Z3 (`Forest Apartment`)** remains omitted for Jan–Feb 2027 until `openToChannelsUntil` is extended in `IzeraJizera`.
   - **[GREEN]** P0 containment (`ad5acdb`) & RODO Art. 32–33 log triage (`275,381` Caddy records): `0` hits on removed/locked admin routes; no Art. 33 breach trigger.
2. **Christmas Voucher + Jan/Feb Ferie Launch & Slow-Tourism PR (`D3.1` / `D3.2`):**
   - **[GREEN staged]** Launch pack at [`docs/campaigns/w50-xmas-ferie-launch-pack-2026-12-10.md`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/docs/campaigns/w50-xmas-ferie-launch-pack-2026-12-10.md) (Option 2A Meta `15 PLN/d` WA + `15 PLN/d` `/pl/vouchers`, `150 PLN` kill-switch; vetted `#1–#20` past-guest wave) and `COM-05` TVP3 Wrocław draft at [`docs/campaigns/drafts/2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/docs/campaigns/drafts/2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt).
3. **Corporate Mid-Week Staycations (`D3.4`):**
   - Untouched per scope lock (Target: 4 mid-week Mon–Thu stays / wellness voucher bundles @ `2,500 PLN` = `10,000 PLN`).

## Definition of Done & Security / Ops Gaps
- **Hostinger `.env` Secret Rotation (`[YELLOW]`):** Precautionary rotation of `STRIPE_SECRET_KEY`, `SMTP_PASS`, and setting `HOSTINGER_WEBHOOK_SECRET` (optional `ADMIN_ACCESS_TOKEN`) awaits Jan's Option A/B call on `/var/www/Zagroda_adoption/.env`.
- **Caddy Log Rotation Note:** `/var/log/caddy/live-access.log` is `0` bytes while Caddy writes to `live-access.log.1` (`46 MB`) — queue `caddy reload`/logrotate `copytruncate` fix later.
- **CI / Ops Gaps:** Add CI gate (`lint` + `typecheck` + `test` + `build`), `/api/health`, shared `stef-logger`, and fix pre-existing `lint`/`tsc` errors + `MISSING_MESSAGE: home.bookStay (cs)` / `home.planVisit (cs)`.

## Next Actions
1. **Jan (Tonight):** Check live `https://zagrodaalpakoterapii.com/pl` and confirm the real barn video framing/brightness looks good.
2. **Jan:** Pick Option A (rotate Hostinger `.env` secrets + `/pl/vouchers` checkout check) or Option B (defer), and extend Z3 (`Forest Apartment`) `openToChannelsUntil` in `IzeraJizera`.
3. **Jan & Dorota Fura:** Launch Meta Option 2A (`150 PLN` kill-switch), send vetted `#1–#20` past-guest wave, and confirm filming dates for `COM-05` TVP3 Wrocław.
