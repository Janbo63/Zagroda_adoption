# Zagroda Alpakoterapii — W50 Christmas Voucher & Jan/Feb Ferie Launch Pack (`Thu 10.12.2026`)

- **Prepared**: `2026-12-07` (for **Thu 10.12.2026** launch with **Dorota Fura**)
- **Refreshes**: [`week4-commercial-recovery-pack-2026-11-18.md`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/docs/campaigns/week4-commercial-recovery-pack-2026-11-18.md)
- **Scope Guardrail**: Covers **D3.1 / D3.2** (Meta Option 2A, Vetted `#1–#20` Past-Guest Wave, `COM-05` TVP3 Wrocław follow-up). **Corporate Mid-Week Staycations (`D3.4`) is explicitly untouched.**
- **Pre-Flight Gate (`fact-sentinel`)**: **PASSED** (`Dorota Fura`, `Jan Fura`, `FutureSolutions Jan Fura`, `Orłowice 24, 59-630 Mirsk`, `NIP: 6161566678`, `REGON: 383008039`, Guest Tel/WhatsApp: `+48 695 545 330`, zero placeholders, zero hyperbole).

---

## PART 0: Mandatory Pre-Launch Gates (Before Turning Paid Meta Ads ON Thu 10.12)

P0 containment (`ad5acdb`) is live and verified on `zagrodaalpakoterapii.com` (`/pl/admin/campaigns` → `403`, `/autumn-ad-preview.html` → `403`, `/api/test-voucher` → `403`, `/api/certificates/generate-certificate` → `401`, `/pl/vouchers` → `200`). Complete these three gates before enabling paid spend:

1. **Hostinger `.env` Secret Rotation (Owner: Jan — Mandatory before Meta launch):**
   - Rotate `STRIPE_SECRET_KEY`, `SMTP_PASS`, `HOSTINGER_WEBHOOK_SECRET`, and (optional) `ADMIN_ACCESS_TOKEN` in `/var/www/Zagroda_adoption/.env` on `46.202.129.30`.
   - Recreate container (`docker compose up -d --force-recreate`) and verify one live `/pl/vouchers` checkout redirect to `checkout.stripe.com` (close without paying).
2. **Open Jan–Feb 2027 Ferie Calendar & Rates in Beds25/IzeraJizera (Owner: Jan — Operational Blocker for `/pl/stay`):**
   - Live availability check on `2026-12-07` confirmed `2026-12-14..2026-12-16` has all 3 rooms open (`Garden Room` `560 PLN`, `Jungle Room` `560 PLN`, `Forest Apartment` `680 PLN`), whereas `2027-01-11..13`, `2027-01-18..20`, and `2027-02-01..03` all returned `availableRooms: []`.
   - Open and price Jan–Feb 2027 Ferie dates in Beds25/IzeraJizera before promoting direct `/pl/stay` Ferie bookings (otherwise route Ferie stay inquiries to WhatsApp `+48 695 545 330` where Ad Set 1 already directs).
3. **Zoho Voucher Redemption Lookup Fix (Owner: Robin — Quick Follow-Up PR):**
   - Live verification of `/api/booking/intent` on `2026-12-07` caught that Zoho CRM rejects `(Voucher_Code:equals:...)` with `400 INVALID_QUERY` (`the field is not available for search`), returning HTTP `500` in `lib/voucher-server.ts` (and `lib/zoho-booking.ts:181`), while `lib/zoho.ts:264` writes voucher codes into `Description`.
   - Buying Christmas Vouchers on `/pl/vouchers` and receiving the instant PDF email works independently, but redeeming non-seasonal Zoho voucher codes on `/pl/stay` needs this follow-up fix before guests redeem gift vouchers.

---

## PART 1: Option 2A Meta Campaign Spec (`Thu 10.12.2026`)

### 1.1 Financial Guardrails & Automated Kill-Switch Rules (Mandatory Before Launch)

| Parameter | Locked Setting |
|---|---|
| **Meta Ad Account** | `act_2424973274198583` |
| **Meta Pixel** | `1054665503839276` (`InitiateCheckout` + `Purchase` verified live on `/pl/vouchers`) |
| **Campaign Budget (`30.00 PLN / day` Total)** | **Ad Set 1 (`15 PLN/day`)**: `Click-to-WhatsApp` (`+48 695 545 330`) — Day Visits, Winter Barn & Jan/Feb Ferie Stays · **Ad Set 2 (`15 PLN/day`)**: `Sales (Purchase)` → `/pl/vouchers` — Christmas Gift Vouchers & Adoptions |
| **Max Test Window / Spend Ceiling** | **`150.00 PLN` total spend** (`5` days @ `30 PLN/day`) |
| **Target CPA Ceiling** | **`<= 15.00 PLN` per WhatsApp conversation** (Ad Set 1) · **`<= 50.00 PLN` per completed `Purchase`** (Ad Set 2) |
| **Automated Rule #1 (Mid-Point Gate at `75 PLN`)** | **`IF Ad Set 2 Spend >= 75.00 PLN AND InitiateCheckout < 2 THEN Turn Off Ad Set 2`** (and pause Ad Set 1 if `0` WhatsApp conversations after `75 PLN`). |
| **Automated Rule #2 (`150 PLN` Zero-Sale Kill-Switch)** | **`IF Campaign Lifetime Spend >= 150.00 PLN AND Purchases == 0 AND WhatsApp Bookings == 0 THEN Turn Off Campaign Immediately`**. Zero manual overrides. |
| **Scaling Gate** | Continue beyond `150 PLN` only if `Purchases >= 3` (`CPA <= 50 PLN`) OR verified Stripe/WhatsApp revenue `>= 600 PLN` (`ROAS >= 4.0x`). |

### 1.2 Audience & Geo-Targeting Structure

- **Ad Set 1 (`PL — Day Visits, Winter Barn & Jan/Feb Ferie via WhatsApp`, `15 PLN/day`):**
  - **Locations:** `Świeradów-Zdrój (+20 km)` + `Wrocław (+25 km)`, `Jelenia Góra (+25 km)`, `Legnica (+20 km)`, `Lubań / Bolesławiec / Zgorzelec (+20 km)`.
  - **Age:** `26–58`.
  - **Placements:** Instagram Reels, Facebook Reels, Facebook Feed, Instagram Feed (exclude Audience Network).
- **Ad Set 2 (`PL — Christmas Vouchers & Adoptions`, `15 PLN/day`):**
  - **Locations:** `Wrocław (+25 km)`, `Jelenia Góra (+25 km)`, `Legnica (+20 km)`, `Lubań / Bolesławiec / Zgorzelec (+20 km)`.
  - **Age:** `26–58`.
  - **Placements:** Instagram Reels, Facebook Reels, Facebook Feed, Instagram Feed (exclude Audience Network).

### 1.3 Creative Assets & Ad Copy (Authentic Barn Video Pack + Verified Photos)

- **Ad Set 1 Video (`15 PLN/d` WhatsApp):** `cut1-visits-stays-9x16.mp4` (Reels/Stories) + `cut1-visits-stays-4x5.mp4` (Feed).
- **Ad Set 2 Video (`15 PLN/d` `/pl/vouchers`):** `cut2-christmas-vouchers-9x16.mp4` (Reels/Stories) + `cut2-christmas-vouchers-4x5.mp4` (Feed).
- **Verified Static Backup:** [`public/images/press/2-Spacer-z-alpakami-w-lesie-Orlowice.jpg`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/public/images/press/2-Spacer-z-alpakami-w-lesie-Orlowice.jpg) + [`public/images/adoption/alpaca-mascots.jpg`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/public/images/adoption/alpaca-mascots.jpg).

#### Ad Creative 1A (`PL` — Day Visits & Jan/Feb Ferie · Click-to-WhatsApp)
- **Primary Text (`PL`):**
  ```text
  Zimowa pogoda w górach lub plan na Ferie 2027 w Górach Izerskich? 🦙❄️

  W Zagrodzie Alpakoterapii w Orłowicach (8 min od gondoli Ski & Sun w Świeradowie-Zdroju) w deszcz czy śnieg zapraszamy do naszej przytulnej, oświetlonej lampkami ceglanej stodoły z dywanami i poduszkami — siedzicie w cieple tuż obok naszych 6 alpak! ✨

  • Zimowe spacery i spotkania pod dachem w stodole (dla rodzin i par)
  • Wolne grudniowe terminy przed Świętami oraz rezerwacje na Ferie Zimowe styczeń–luty 2027 (zadatek tylko 10%)

  👇 Napisz do nas bezpośrednio na WhatsApp (+48 695 545 330), a od razu sprawdzimy wolne godziny i pokoje!
  ```
- **Headline (`PL`):** `🦙 Zimowa stodoła z alpakami i Ferie w Orłowicach`
- **CTA Button:** `Wyślij wiadomość przez WhatsApp` (`Send WhatsApp Message`)

#### Ad Creative 1B (`PL` — Christmas Voucher + Adoption · `/pl/vouchers`)
- **Primary Text (`PL`):**
  ```text
  Szukasz prezentu pod choinkę, który daje prawdziwe emocje zamiast kolejnej rzeczy na półkę? 🎄🦙

  Podaruj bliskim spotkanie z alpakami w Orłowicach (Góry Izerskie, 8 min od Świeradowa-Zdroju) — nawet w zimową niepogodę zapraszamy do naszej ciepłej, oświetlonej lampkami stodoły z dywanami i poduszkami, gdzie siedzicie tuż obok naszych 6 alpak! ✨

  🎁 Prezent gotowy w 2 minuty (imienny PDF od razu na e-mail):
  • Świąteczny Voucher Podarunkowy (od 100 zł — ważny 12 miesięcy na spacery z alpakami, wizyty w zimowej stodole oraz pobyty w ferie i przez cały rok)
  • Wirtualna Adopcja Alpaki na 12 miesięcy (od 149 zł — imienny certyfikat + spotkanie ze stadem na farmie)

  👇 Kliknij poniżej i zamów imienny voucher lub certyfikat pod choinkę:
  ```
- **Headline (`PL`):** `🎄 Voucher z Alpakami pod Choinkę (PDF w 2 minuty)`
- **Description (`PL`):** `Ważny 12 miesięcy • Zimowa stodoła w cenie • Orłowice k. Świeradowa`
- **CTA Button:** `Kup teraz` (`Shop Now`)
- **Destination URL (`PL`):** `https://zagrodaalpakoterapii.com/pl/vouchers?utm_source=meta_ads&utm_medium=paid_social&utm_campaign=w50_xmas_ferie_cap50`

---

## PART 2: Vetted `#1–#20` Past-Guest Wave (`Thu 10.12.2026`)

### 2.1 Numbered `#1–#20` Vetted Roster & Channel Rules

- **`#1–#16` Direct Email & WhatsApp (Zoho CRM verified personal emails/phones — NOT `@guest.booking.com`)**
- **`#17–#20` Booking.com Extranet Inbox ONLY (`admin.booking.com`) — NEVER send external SMTP to `@guest.booking.com` relays**

| # | Guest Name | Segment & Channel | Email / Extranet Channel | WhatsApp / Mobile | Last Record | Spend (PLN) |
|---:|---|---|---|---|---|---:|
| 1 | **Volodymyr Miroshnychenko** | `PL` Direct (Email + WA) | `vladimir.miroshnichenko69@gmail.com` | `+48 574 116 354` | `2026-10-02` (`ZBo1631`) | `640.00` |
| 2 | **Kluzman** *(Gold Micky Patron)* | `PL` Direct (Email) | `kluzman@gmail.com` | — | `2026-09-29` (`Adoption`) | `999.00` |
| 3 | **Kamila Kozaczyk** | `PL` Direct (Email + WA) | `olanin@o2.pl` | `+48 736 489 736` | `2026-08-14` (`ZBo1606`) | `620.00` |
| 4 | **Paweł Olejniczak** | `PL` Direct (Email + WA) | `oliwa84@wp.pl` | `+48 502 442 464` | `2026-08-03` (`ZBo1602`) | `1,240.00` |
| 5 | **Janusz Siwoń** | `PL` Direct (Email + WA) | `jas28@tlen.pl` | `+48 790 677 309` | `2026-07-21` (`ZBo1598`) | `1,610.00` |
| 6 | **Łukasz Kumor** | `PL` Direct (Email + WA) | `wibowit@gmail.com` | `+48 797 734 157` | `2026-07-17` (`ZBo1597`) | `624.00` |
| 7 | **Beata Michnik** | `PL` Direct (Email + WA) | `boberland@op.pl` | `+48 609 485 091` | `2026-07-05` (`ZBo1593`) | `932.00` |
| 8 | **Katarzyna Sikoń** | `PL` Direct (Email + WA) | `kasiaantcz@poczta.onet.pl` | `+48 502 133 681` | `2026-06-26` (`ZBo1591`) | `660.00` |
| 9 | **Patrycja Merta** | `PL` Direct (Email) | `patrycjagabryel@gmail.com` | — | `2025-10-17` (`ZBo1524`) | `510.00` |
| 10 | **Monika Biskup** | `PL` Direct (Email) | `monibisk@interia.eu` | — | `2025-05-23` (`ZBo1482`) | `710.00` |
| 11 | **Joanna Dominiczak** | `PL` Direct (Email + WA) | `joanna.ewa.dominiczak@gmail.com` | `+48 791 455 942` | Direct Guest Contact | — |
| 12 | **Michal Žitňan** | `CZ` Direct (Email + WA) | `michal.zitnan@seznam.cz` | `+420 722 944 651` | `2026-10-28` (`ZBo1636`) | `648.00` |
| 13 | **Natalia Schneeweis** | `CZ` Direct (Email + WA) | `natalia.brzezny@gmail.com` | `+420 605 196 427` | `2026-08-09` (`ZBo1605`) | `990.00` |
| 14 | **Marcela Felbáb Zimová** | `CZ` Direct (Email) | `marcela.zimova@seznam.cz` | — | `2026-01-16` (`ZBo1535`) | `744.00` |
| 15 | **Michael Kaufmann** | `DE` Direct (Email + WA) | `Mekmann03@gmail.com` | `+49 151 41968816` | `2026-07-28` (`ZBo1600`) | `1,230.00` |
| 16 | **Vijith Abraham Suresh Kumar** | `EN` Direct (Email) | `svijithabraham@gmail.com` | — | `2026-08-09` (`ZBo1601`) | `642.60` |
| 17 | **Justyna Basińska** | `PL` Extranet Inbox Only | `admin.booking.com` (recent autumn stay) | — | Autumn 2026 OTA | OTA |
| 18 | **Kamila Ungiadze** | `PL` Extranet Inbox Only | `admin.booking.com` (recent autumn stay) | — | Autumn 2026 OTA | OTA |
| 19 | **Apanasowicz Anna** | `PL` Extranet Inbox Only | `admin.booking.com` (recent autumn stay) | — | Autumn 2026 OTA | OTA |
| 20 | **Grzegorz Brysz** | `PL` Extranet Inbox Only | `admin.booking.com` (recent autumn stay) | — | Autumn 2026 OTA | OTA |

*(Availability truth note: Sylwester 30.12–01.01 has Garden & Jungle Rooms booked, so all copy leads with Christmas Vouchers + Jan/Feb Ferie Zimowe + mid-week December dates rather than Sylwester.)*

---

### 2.2 Ready-to-Send Refreshed Copy (`PL` / `CZ` / `DE` / `EN`)

#### 🇵🇱 POLISH (`PL` — `#1–#11` Direct + `#17–#20` Extranet Inbox)

**Email Subject:** `Vouchery pod choinkę i Ferie Zimowe 2027 w Orłowicach 🎄🦙 (-15% dla Powracających Gości)`
**To (BCC):** `#1–#11` emails above

**Email Body (`PL`):**
```text
Dzień dobry,

tu Dorota i Jan Fura z Zagrody Alpakoterapii w Orłowicach. Bardzo ciepło wspominamy Państwa wizytę u nas i dzielimy się naszym programem na Święta oraz nadchodzące Ferie Zimowe 2027 w Górach Izerskich:

1. PREZENTY POD CHOINKĘ GOTOWE W 2 MINUTY (imienny PDF na e-mail):
• Świąteczne Vouchery Podarunkowe (od 100 zł, ważne 12 miesięcy na spacery, spotkania w zimowej stodole i noclegi): https://zagrodaalpakoterapii.com/pl/vouchers
• Wirtualna Adopcja Alpaki na 12 miesięcy (Bronze 149 zł / Silver 349 zł ze spacerem / Gold VIP 999 zł z weekendowym pobytem i ręcznie robioną maskotką z wełny alpaki): https://zagrodaalpakoterapii.com/pl/adopt

2. FERIE ZIMOWE STYCZEŃ–LUTY 2027 ORAZ GRUDNIOWE TERMINY (-15% dla Powracających Gości + prywatne spotkanie z alpakami gratis)
Otwieramy zapisy na spokojne Ferie Zimowe w Górach Izerskich (8 minut od gondoli Ski & Sun w Świeradowie-Zdroju) oraz mamy jeszcze wolne pokoje w połowie grudnia przed Świętami.
• Dla powracających Gości przygotowaliśmy 15% zniżki przy rezerwacji bezpośredniej (wystarczy odpowiedzieć na tego maila lub napisać na WhatsApp: +48 695 545 330, zadatek tylko 10%).

3. NOWOŚĆ NA ZIMĘ: Przytulna, oświetlona lampkami stodoła z alpakami (w cenie każdego pobytu i wizyty)
Gdy pogoda w górach nie rozpieszcza, przenosimy spotkania pod dach! W naszej ceglanej stodole z dywanami, poduszkami i sianem można w cieple usiąść tuż obok Teddy’ego, Elvisa, Ricky’ego, Micky’ego, Freddy’ego i Suri (wideo ze stodoły: https://www.facebook.com/share/r/1EPSYJYUkz/).

Serdecznie pozdrawiamy z Orłowic i życzymy pięknego, spokojnego grudnia!

Dorota i Jan Fura
Zagroda Alpakoterapii (FutureSolutions Jan Fura)
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp: +48 695 545 330
https://zagrodaalpakoterapii.com/pl
```

**WhatsApp / Extranet Message (`PL` — `#1, #3–#8, #11` WhatsApp + `#17–#20` Booking.com Extranet):**
```text
Dzień dobry! 🦙🎄 Tu Dorota i Jan z Zagrody Alpakoterapii w Orłowicach. Na zimę otworzyliśmy dla Gości przytulną, rozświetloną lampkami stodołę z dywanami i poduszkami, gdzie nawet w śnieg czy deszcz można posiedzieć w cieple tuż obok alpak (wideo: https://www.facebook.com/share/r/1EPSYJYUkz/).

Dla naszych powracających Gości przygotowaliśmy:
🎁 Świąteczne Vouchery (od 100 zł, ważne 12 miesięcy) oraz Adopcje Alpak z imiennym certyfikatem PDF pod choinkę w 2 minuty: https://zagrodaalpakoterapii.com/pl/vouchers
❄️ -15% na Ferie Zimowe (styczeń–luty 2027) oraz wolne przedświąteczne terminy w grudniu przy rezerwacji bezpośredniej tutaj (zadatek tylko 10%).

Pozdrawiamy ciepło z Gór Izerskich! Dorota i Jan
```

---

#### 🇨🇿 CZECH (`CZ` — `#12–#14` Direct)

**Email Subject:** `Vánoční poukazy a zimní prázdniny 2027 v Orłowicích 🎄🦙 (-15 % pro vracející se hosty)`
**To (BCC):** `michal.zitnan@seznam.cz`, `natalia.brzezny@gmail.com`, `marcela.zimova@seznam.cz`

**Email Body (`CZ`):**
```text
Dobrý den,

zdraví Vás Dorota a Jan Fura ze Zagrody Alpakoterapii v Orłowicích (jen 15 minut od Nového Města pod Smrkem). Rádi vzpomínáme na Vaši návštěvu a posíláme přehled na Vánoce a zimní sezónu leden–únor 2027 v Jizerských horách:

1. VÁNOČNÍ DÁRKY POD STROMEČEK DO 2 MINUT (okamžité PDF na e-mail):
• Vánoční dárkové poukazy (od 100 PLN / cca 20 EUR, platnost 12 měsíců na procházky s alpakami, posezení v zimní stodole i pobyty): https://zagrodaalpakoterapii.com/cs/vouchers
• Virtuální adopce alpaky (Bronze 149 PLN / Silver 349 PLN s procházkou / Gold VIP 999 PLN včetně víkendového pobytu a ručně vyráběné loutky z alpačí vlny): https://zagrodaalpakoterapii.com/cs/adopt

2. ZIMNÍ POBYTY V LEDNU A ÚNORU 2027 + PROSINCOVÉ TERMÍNY (-15 % pro vracející se hosty)
Otevíráme termíny na klidné zimní pobyty a jarní prázdniny v Jizerských horách (8 minut od kabinkové lanovky Ski & Sun Świeradów-Zdrój) a máme ještě několik volných nocí v polovině prosince.
• Jako vracející se hosté máte 15% slevu při přímé rezervaci (stačí odpovědět na tento e-mail nebo napsat na WhatsApp: +48 695 545 330, záloha pouze 10 % + soukromé setkání s alpakami zdarma).

3. NOVINKA NA ZIMU: Útulná, světýlky nasvícená stodola s alpakami (v ceně pobytu i návštěvy)
Když na horách prší nebo sněží, přesouváme setkání pod střechu naší cihlové stodoly s koberci a polštáři přímo mezi alpakami Teddym, Elvisem, Rickym, Mickym, Freddym a Suri (video: https://www.facebook.com/share/r/1EPSYJYUkz/).

Přejeme Vám krásný a klidný předvánoční čas!

Dorota a Jan Fura
Zagroda Alpakoterapii (FutureSolutions Jan Fura)
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp: +48 695 545 330
https://zagrodaalpakoterapii.com/cs
```

**WhatsApp (`CZ` — `#12` `+420 722 944 651`, `#13` `+420 605 196 427`):**
```text
Dobrý den! 🦙🎄 Zdraví Dorota a Jan ze Zagrody Alpakoterapii v Orłowicích. Na zimu jsme otevřeli útulnou, světýlky nasvícenou stodolu s koberci a polštáři, kde si i za sněhu či deště posedíte v teple přímo mezi alpakami (video: https://www.facebook.com/share/r/1EPSYJYUkz/).

Pro naše vracející se hosty máme:
🎁 Vánoční dárkové poukazy a adopce alpak v PDF pod stromeček do 2 minut: https://zagrodaalpakoterapii.com/cs/vouchers
❄️ -15 % na zimní pobyty v lednu a únoru 2027 (i volné prosincové termíny) při přímé rezervaci zde na WhatsApp.

Srdečně zdravíme z Jizerských hor! Dorota a Jan
```

---

#### 🇩🇪 GERMAN (`DE` — `#15` Direct)

**Email Subject:** `Weihnachtsgutscheine & Winterferien 2027 in Orłowice 🎄🦙 (-15 % für Stammgäste)`
**To:** `Mekmann03@gmail.com`

**Email Body (`DE`):**
```text
Guten Tag Herr Kaufmann,

herzliche Grüße von Dorota und Jan Fura aus der Zagroda Alpakoterapii in Orłowice! Wir erinnern uns sehr gerne an Ihren Besuch bei uns im Sommer und möchten Ihnen unsere Winter- und Weihnachtsideen im Isergebirge vorstellen:

1. WEIHNACHTSGESCHENKE IN 2 MINUTEN (Sofort-PDF per E-Mail):
• Weihnachts-Geschenkgutscheine (ab 20 € / 100 PLN, 12 Monate gültig für Spaziergänge, Winterscheune & Übernachtungen): https://zagrodaalpakoterapii.com/de/vouchers
• Alpaka-Patenschaften (Bronze 149 PLN / Silver 349 PLN / Gold VIP 999 PLN inkl. Wochenendaufenthalt): https://zagrodaalpakoterapii.com/de/adopt

2. WINTERFERIEN JANUAR–FEBRUAR 2027 & DEZEMBER-TERMINE (-15 % Stammgast-Vorteil)
Wir starten die Buchungen für ruhige Winterferien im Isergebirge (nur 8 Min. zur Gondelbahn Ski & Sun in Świeradów-Zdrój) und haben noch freie Zimmer vor Weihnachten Mitte Dezember.
• Als Stammgast erhalten Sie 15 % Rabatt bei Direktbuchung per Antwort auf diese E-Mail oder per WhatsApp (+48 695 545 330, nur 10 % Anzahlung + privates Alpaka-Treffen inklusive).

3. NEU IM WINTER: Unsere gemütliche, mit Lichterketten beleuchtete Alpaka-Scheune (in jedem Aufenthalt inklusive)
Wenn es draußen regnet oder schneit, verlegen wir das Treffen in unsere Backsteinscheune mit Teppichen und Kissen direkt bei Teddy, Elvis, Ricky, Micky, Freddy und Suri (Video: https://www.facebook.com/share/r/1EPSYJYUkz/).

Wir wünschen Ihnen eine wunderbare Vorweihnachtszeit!

Herzliche Grüße
Dorota und Jan Fura
Zagroda Alpakoterapii (FutureSolutions Jan Fura)
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp: +48 695 545 330
https://zagrodaalpakoterapii.com/de
```

**WhatsApp (`DE` — `#15` `+49 151 41968816`):**
```text
Hallo Herr Kaufmann! 🦙🎄 Herzliche Grüße von Dorota und Jan aus der Zagroda Alpakoterapii in Orłowice. Für den Winter haben wir unsere gemütliche, mit Lichterketten beleuchtete Scheune mit Teppichen und Kissen eingerichtet, in der man auch bei Schnee oder Regen direkt bei den Alpakas sitzen kann (Video: https://www.facebook.com/share/r/1EPSYJYUkz/).

Für Sie als Stammgast bieten wir:
🎁 Weihnachts-Geschenkgutscheine & Alpaka-Patenschaften als Sofort-PDF: https://zagrodaalpakoterapii.com/de/vouchers
❄️ -15 % auf Winteraufenthalte im Januar & Februar 2027 (sowie freie Dezember-Termine) bei Direktbuchung hier per WhatsApp.

Liebe Grüße aus dem Isergebirge! Dorota & Jan
```

---

#### 🇬🇧 ENGLISH (`EN` — `#16` Direct)

**Email Subject:** `Christmas Gift Vouchers & Winter Holiday Stays 2027 in Orłowice 🎄🦙 (-15% Returning Guest Offer)`
**To:** `svijithabraham@gmail.com`

**Email Body (`EN`):**
```text
Dear Vijith,

Warm greetings from Dorota and Jan Fura at Zagroda Alpakoterapii in Orłowice! We fondly remember your stay with us in August and wanted to share what we have prepared for Christmas and the Jan–Feb 2027 winter season in the Izera Mountains:

1. INSTANT CHRISTMAS GIFTS (Printable PDF in 2 Minutes):
• Christmas Gift Vouchers (from 100 PLN / 20 EUR, valid 12 months for alpaca walks, indoor barn visits, and farmhouse stays): https://zagrodaalpakoterapii.com/en/vouchers
• Symbolic 12-Month Alpaca Adoption Packages (Bronze 149 PLN / Silver 349 PLN / Gold VIP 999 PLN incl. weekend stay & handmade alpaca wool mascot): https://zagrodaalpakoterapii.com/en/adopt

2. WINTER HOLIDAY STAYS (JAN–FEB 2027) & MID-DECEMBER AVAILABILITY (-15% Returning Guest Discount)
We are opening bookings for winter breaks in the Izera Mountains (8 minutes from the Świeradów-Zdrój ski gondola) and still have mid-December rooms available before Christmas.
• As a returning guest, enjoy 15% off when booking directly by replying to this email or messaging us on WhatsApp (+48 695 545 330, only 10% deposit + free private alpaca meet & greet).

3. NEW FOR WINTER: Our Cosy, Fairy-Lit Indoor Alpaca Barn (Included in Every Stay & Visit)
When mountain weather turns snowy or wet, we move indoors to our brick barn with carpets and cushions where you can sit right alongside Teddy, Elvis, Ricky, Micky, Freddy, and Suri (Video: https://www.facebook.com/share/r/1EPSYJYUkz/).

Wishing you a wonderful pre-Christmas season!

Warm regards,
Dorota and Jan Fura
Zagroda Alpakoterapii (FutureSolutions Jan Fura)
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp: +48 695 545 330
https://zagrodaalpakoterapii.com/en
```

---

## PART 3: Staged `COM-05` TVP3 Wrocław Follow-Up Email

- **Staged Draft File:** [`docs/campaigns/drafts/2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/docs/campaigns/drafts/2026-12-10_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt)
- **Key Refresh vs. 18.11 Draft:** Updated filming invitation window from *"w drugiej połowie listopada bądź przed Świętami w grudniu"* to **"przed Świętami w grudniu (10–23 grudnia) lub na początku sezonu ferii zimowych w styczniu"**.
- **Dispatch Rule:** Do **NOT** send until Jan & Dorota Fura confirm filming availability dates for `10–23.12` / January.
