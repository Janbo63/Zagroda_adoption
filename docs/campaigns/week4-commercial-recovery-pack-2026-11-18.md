# Zagroda Alpakoterapii — Week 4 Commercial Recovery Pack (`2026-W47`)

- **Prepared**: `2026-11-18` (for `Fri 20.11` & `Sun 22.11` Execution Gate)
- **Commercial Baseline**:
  - **November 2026 MTD Actuals**: **`0.00 PLN` / `6,000 PLN` target (`0.0%`)** after `ZBo1634` (Alexej Simonov, `1,265 PLN`, Check-In `2026-11-18`) was marked `Cancelled` in Zoho CRM.
  - **December 2026 Booked Actuals**: **`0.00 PLN` / `10,000 PLN` target (`0.0%`)** (only private/family block `ZBo1637` Graham Kitchener `03–06.12` and `Paweł Wrocław` `26.12` `0 PLN` on book).
  - **Commercial Drought**: **35 days** since last paid commercial booking (`ZBo1636` Michal Žitňan, `648 PLN`, booked `2026-10-14`).
- **Pre-Flight Gate (`fact-sentinel`)**: **PASSED** (`Dorota Fura` / `Jan Fura`, `Orłowice 24, 59-630 Mirsk`, `NIP: 6161566678`, `REGON: 383008039`, Guest Tel/WhatsApp: `+48 695 545 330`, zero placeholders, zero hyperbole).

---

## PART 1: Zoho CRM Past Commercial Guest Segmentation (`PL` / `CZ` / `DE` / `EN`) & Ready-to-Send Copy

### 1.1 Empirical Zoho CRM Audit (`675` Contacts × `162` Bookings × `14` Adoptions × `4` Vouchers)

Cross-referencing all Zoho CRM modules (`Bookings`, `Contacts`, `Adoptions`, `Vouchers`) and merging duplicate Contact records by normalized guest name yields two distinct tiers:

1. **Tier A — `16` Verified Direct-Reachable Past Guests & Patrons (`12,159.60 PLN` historical spend):**
   - Have **real personal email addresses** (`@gmail.com`, `@wp.pl`, `@seznam.cz`, `@o2.pl`, `@op.pl`, `@onet.pl`, `@tlen.pl`, `@interia.eu`) and/or **verified mobile/WhatsApp numbers** (`+48`, `+420`, `+49`).
   - **Action**: Dispatch **1-to-1 WhatsApp message + Personal Direct Email** from Dorota & Jan Fura (`marketing@zagrodaalpakoterapii.com` / WhatsApp `+48 695 545 330`).
2. **Tier B — `66` Booking.com Proxy Contacts (`@guest.booking.com` across `PL: 52`, `CZ: 3`, `DE: 3`, `EN/Intl: 8`):**
   - **Realism & Deliverability Guardrail**: Booking.com automatically deactivates `@guest.booking.com` relay addresses ~14–30 days after checkout for external SMTP mail (which caused the September `MAILER-DAEMON` bounces). **Do NOT mass-blast `@guest.booking.com` via external SMTP.** Instead, message recent autumn guests (`Justyna Basińska`, `Kamila Ungiadze`, `Apanasowicz Anna`, `Grzegorz Brysz`) directly inside the **Booking.com Extranet Inbox (`admin.booking.com`)** where messages still reach their Booking.com app.

---

### 1.2 Tier A Segmented Contact Roster (Direct Email + WhatsApp)

#### 🇵🇱 Polish Segment (`PL` — 11 Direct Contacts | `8` WhatsApp + `11` Direct Emails | `9,544.00 PLN` Spend)

| # | Guest Name | Direct Email | WhatsApp / Mobile | Last Stay / Record | Spend (PLN) | Zoho Contact ID |
|---|---|---|---|---|---:|---|
| 1 | **Volodymyr Miroshnychenko** | `vladimir.miroshnichenko69@gmail.com` | `+48 574 116 354` | `2026-10-02` (`ZBo1631`, Website `pl`) | `640.00` | `884394000002195001` |
| 2 | **Kluzman** *(Gold Micky Patron)* | `kluzman@gmail.com` | — | `2026-09-29` (`Adoption - Micky Gold`) | `999.00` | `884394000002205001` |
| 3 | **Kamila Kozaczyk** | `olanin@o2.pl` | `+48 736 489 736` | `2026-08-14` (`ZBo1606`) | `620.00` | `884394000001895002` |
| 4 | **Paweł Olejniczak** | `oliwa84@wp.pl` | `+48 502 442 464` | `2026-08-03` (`ZBo1602`) | `1,240.00` | `884394000001712001` |
| 5 | **Janusz Siwoń** | `jas28@tlen.pl` | `+48 790 677 309` | `2026-07-21` (`ZBo1598`) | `1,610.00` | `884394000001708001` |
| 6 | **Łukasz Kumor** | `wibowit@gmail.com` | `+48 797 734 157` | `2026-07-17` (`ZBo1597`) | `624.00` | `884394000001700001` |
| 7 | **Beata Michnik** | `boberland@op.pl` | `+48 609 485 091` | `2026-07-05` (`ZBo1593`) | `932.00` | `884394000001677001` |
| 8 | **Katarzyna Sikoń** | `kasiaantcz@poczta.onet.pl` | `+48 502 133 681` | `2026-06-26` (`ZBo1591`) | `660.00` | `884394000001612001` |
| 9 | **Patrycja Merta** | `patrycjagabryel@gmail.com` | — | `2025-10-17` (`ZBo1524`) | `510.00` | `884394000000989006` |
| 10 | **Monika Biskup** | `monibisk@interia.eu` | — | `2025-05-23` (`ZBo1482`) | `710.00` | `884394000000977026` |
| 11 | **Joanna Dominiczak** | `joanna.ewa.dominiczak@gmail.com` | `+48 791 455 942` | Direct Guest Contact | — | `884394000001036001` |

#### 🇨🇿 Czech Segment (`CZ` — 3 Direct Contacts + 3 OTA Contacts | `2` WhatsApp + `3` Direct Emails | `2,382.00 PLN` Spend)

| # | Guest Name | Direct Email | WhatsApp / Mobile | Last Stay / Record | Spend (PLN) | Zoho Contact ID |
|---|---|---|---|---|---:|---|
| 1 | **Michal Žitňan** | `michal.zitnan@seznam.cz` | `+420 722 944 651` | `2026-10-28` (`ZBo1636`, Website `cs`) | `648.00` | `884394000002261002` |
| 2 | **Natalia Schneeweis** *(CZ/PL)* | `natalia.brzezny@gmail.com` | `+420 605 196 427` | `2026-08-09` (`ZBo1605`) | `990.00` | `884394000001553001` |
| 3 | **Marcela Felbáb Zimová** | `marcela.zimova@seznam.cz` | — | `2026-01-16` (`ZBo1535`) | `744.00` | `884394000000983001` |
| *OTA* | *Agata Vackova, Radek Foltin, Petra Hollmannová* | *Booking.com Extranet* | — | *May–Aug 2025/2026* | *`1,766.40`* | *Tier B Extranet* |

#### 🇩🇪 German Segment (`DE` — 1 Direct Contact + 3 OTA Contacts | `1` WhatsApp + `1` Direct Email | `1,230.00 PLN` Spend)

| # | Guest Name | Direct Email | WhatsApp / Mobile | Last Stay / Record | Spend (PLN) | Zoho Contact ID |
|---|---|---|---|---|---:|---|
| 1 | **Michael Kaufmann** | `Mekmann03@gmail.com` | `+49 151 41968816` | `2026-07-28` (`ZBo1600`) | `1,230.00` | `884394000001553012` |
| *OTA* | *Ela Kapp (`2,184.60 PLN`), Paweł Koch, Edyta Hejzner* | *Booking.com Extranet* | — | *Jun–Sep 2025/2026* | *`2,688.60`* | *Tier B Extranet* |

#### 🇬🇧 English / International Segment (`EN` — 1 Direct Contact + 8 OTA Contacts | `642.60 PLN` Spend)

| # | Guest Name | Direct Email | WhatsApp / Mobile | Last Stay / Record | Spend (PLN) | Zoho Contact ID |
|---|---|---|---|---|---:|---|
| 1 | **Vijith Abraham Suresh Kumar** | `svijithabraham@gmail.com` | — | `2026-08-09` (`ZBo1601`) | `642.60` | `884394000001647001` |
| *OTA* | *Maryna Litovchenko, Hiroo Tanaka, Bohdan Nychkalo, Alexej Simonov* | *Booking.com Extranet* | — | *2025–2026* | *`1,887.50`* | *Tier B Extranet* |

---

### 1.3 Ready-to-Send Past-Guest Messages (`PL` / `CZ` / `DE` / `EN`)

#### 🇵🇱 POLISH (`PL`) — Email & WhatsApp

**Email Subject:** `Święta, Zima i Przytulna Stodoła z Alpakami w Orłowicach 🎄🦙 (-15% dla Powracających Gości)`
**To (BCC Batch or 1-to-1):** `vladimir.miroshnichenko69@gmail.com`, `kluzman@gmail.com`, `olanin@o2.pl`, `oliwa84@wp.pl`, `jas28@tlen.pl`, `wibowit@gmail.com`, `boberland@op.pl`, `kasiaantcz@poczta.onet.pl`, `patrycjagabryel@gmail.com`, `monibisk@interia.eu`, `joanna.ewa.dominiczak@gmail.com`

**Email Body (`PL`):**
```text
Dzień dobry,

tu Dorota i Jan Fura z Zagrody Alpakoterapii w Orłowicach. Bardzo ciepło wspominamy Państwa wizytę u nas i chcieliśmy podzielić się tym, co przygotowaliśmy na tegoroczną zimę oraz Święta w Górach Izerskich:

1. NOWOŚĆ NA ZIMĘ: Przytulna, oświetlona lampkami stodoła z alpakami (w cenie każdego pobytu i wizyty)
Gdy pogoda w górach nie rozpieszcza, przenosimy spotkania pod dach! Przygotowaliśmy w naszej ceglanej stodole strefę z dywanami, poduszkami i sianem, gdzie można w cieple usiąść tuż obok Teddy’ego, Elvisa, Ricky’ego, Micky’ego, Freddy’ego i Suri (wideo ze stodoły: https://www.facebook.com/share/r/1EPSYJYUkz/).

2. ZIMOWE POBYTY GRUDNIOWE I SYLWESTER (-15% dla Powracających Gości + prywatne spotkanie z alpakami gratis)
Mamy jeszcze wolne terminy na spokojny grudniowy wypoczynek (8 minut od gondoli Ski & Sun w Świeradowie-Zdroju) oraz kameralnego Sylwestra bez petard i miejskiego hałasu.
• Dla naszych powracających Gości przygotowaliśmy 15% zniżki przy rezerwacji bezpośredniej (wystarczy odpowiedzieć na tego maila lub napisać na WhatsApp: +48 695 545 330, zadatek tylko 10%).
• Sprawdź terminy: https://zagrodaalpakoterapii.com/pl/stay

3. PREZENTY POD CHOINKĘ GOTOWE W 2 MINUTY (PDF na e-mail):
• Świąteczne Vouchery Podarunkowe (od 100 zł, ważne 12 miesięcy na spacery, wizyty w zimowej stodole i noclegi): https://zagrodaalpakoterapii.com/pl/vouchers
• Wirtualna Adopcja Alpaki (Bronze 149 zł / Silver 349 zł ze spacerem / Gold VIP 999 zł z weekendowym pobytem i ręcznie robioną maskotką z wełny alpaki): https://zagrodaalpakoterapii.com/pl/adopt

Serdecznie pozdrawiamy z Orłowic i życzymy spokojnego przedświątecznego czasu!

Dorota i Jan Fura
Zagroda Alpakoterapii
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp: +48 695 545 330
https://zagrodaalpakoterapii.com/pl
```

**WhatsApp Message (`PL` — for `+48 574 116 354`, `+48 736 489 736`, `+48 502 442 464`, `+48 790 677 309`, `+48 797 734 157`, `+48 609 485 091`, `+48 502 133 681`, `+48 791 455 942`):**
```text
Dzień dobry! 🦙🎄 Tu Dorota i Jan z Zagrody Alpakoterapii w Orłowicach. Na zimę otworzyliśmy dla naszych Gości przytulną, rozświetloną lampkami stodołę z dywanami i poduszkami, gdzie nawet w śnieg czy deszcz można posiedzieć w cieple tuż obok alpak (wideo: https://www.facebook.com/share/r/1EPSYJYUkz/).

Dla naszych powracających Gości mamy:
🏡 -15% na grudniowe pobyty i spokojnego Sylwestra w górach (bez fajerwerków!) przy rezerwacji bezpośredniej tutaj na WhatsApp.
🎁 Świąteczne Vouchery (od 100 zł) oraz Pakiety Adopcji Alpak z imiennym certyfikatem PDF pod choinkę w 2 minuty: https://zagrodaalpakoterapii.com/pl/vouchers

Pozdrawiamy ciepło z Gór Izerskich! Dorota i Jan
```

---

#### 🇨🇿 CZECH (`CZ`) — Email & WhatsApp

**Email Subject:** `Vánoce, zima a útulná stodola s alpakami v Orłowicích 🎄🦙 (-15 % pro vracející se hosty)`
**To:** `michal.zitnan@seznam.cz`, `natalia.brzezny@gmail.com`, `marcela.zimova@seznam.cz`

**Email Body (`CZ`):**
```text
Dobrý den,

zdraví Vás Dorota a Jan Fura ze Zagrody Alpakoterapii v Orłowicích (jen 15 minut od Nového Města pod Smrkem). Rádi vzpomínáme na Vaši návštěvu a chtěli jsme Vám dát vědět, co jsme připravili na letošní zimu a Vánoce v Jizerských horách:

1. NOVINKA NA ZIMU: Útulná, světýlky nasvícená stodola s alpakami (v ceně každého pobytu a návštěvy)
Když na horách prší nebo sněží, přesouváme setkání pod střechu! V naší cihlové stodole s koberci a polštáři si můžete v teple a klidu posedět přímo mezi našimi alpakami Teddym, Elvisem, Rickym, Mickym, Freddym a Suri (video ze stodoly: https://www.facebook.com/share/r/1EPSYJYUkz/).

2. PROSINCOVÉ POBYTY A KLIDNÝ SILVESTR (-15 % pro vracející se hosty + soukromé krmení alpak zdarma)
Máme ještě volné termíny na prosincový odpočinek (8 minut od kabinkové lanovky Ski & Sun Świeradów-Zdrój) i klidný Silvestr na samotě bez petard.
• Pro naše vracející se hosty nabízíme 15% slevu při přímé rezervaci (stačí odpovědět na tento e-mail nebo napsat na WhatsApp: +48 695 545 330, záloha pouze 10 %).
• Volné termíny: https://zagrodaalpakoterapii.com/cs/stay

3. VÁNOČNÍ DÁRKY POD STROMEČEK DO 2 MINUT (okamžité PDF na e-mail):
• Vánoční dárkové poukazy (platnost 12 měsíců na procházky s alpakami, posezení v zimní stodole i pobyty): https://zagrodaalpakoterapii.com/cs/vouchers
• Virtuální adopce alpaky (Bronze 149 PLN / Silver 349 PLN s procházkou / Gold VIP 999 PLN včetně víkendového pobytu a ručně vyráběné loutky z alpačí vlny): https://zagrodaalpakoterapii.com/cs/adopt

Přejeme Vám krásný a klidný předvánoční čas!

Dorota a Jan Fura
Zagroda Alpakoterapii
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp: +48 695 545 330
https://zagrodaalpakoterapii.com/cs
```

**WhatsApp Message (`CZ` — for `+420 722 944 651`, `+420 605 196 427`):**
```text
Dobrý den! 🦙🎄 Zdraví Dorota a Jan ze Zagrody Alpakoterapii v Orłowicích. Na zimu jsme pro hosty otevřeli útulnou, světýlky nasvícenou stodolu s koberci a polštáři, kde si i za sněhu či deště posedíte v teple přímo mezi alpakami (video: https://www.facebook.com/share/r/1EPSYJYUkz/).

Pro naše vracející se hosty máme:
🏡 -15 % na prosincové pobyty a klidný Silvestr bez petard při přímé rezervaci zde na WhatsApp.
🎁 Vánoční dárkové poukazy a certifikáty o adopci alpak v PDF pod stromeček do 2 minut: https://zagrodaalpakoterapii.com/cs/vouchers

Srdečně zdravíme z Jizerských hor! Dorota a Jan
```

---

#### 🇩🇪 GERMAN (`DE`) — Email & WhatsApp

**Email Subject:** `Weihnachten, Winter & gemütliche Alpaka-Scheune in Orłowice 🎄🦙 (-15 % für Stammgäste)`
**To:** `Mekmann03@gmail.com`

**Email Body (`DE`):**
```text
Guten Tag Herr Kaufmann,

herzliche Grüße von Dorota und Jan Fura aus der Zagroda Alpakoterapii in Orłowice! Wir erinnern uns sehr gerne an Ihren Besuch bei uns im Sommer und möchten Ihnen kurz zeigen, was wir für diesen Winter und Weihnachten im Isergebirge vorbereitet haben:

1. NEU IM WINTER: Unsere gemütliche, mit Lichterketten beleuchtete Alpaka-Scheune (in jedem Aufenthalt & Besuch inklusive)
Wenn es draußen regnet oder schneit, verlegen wir das Treffen einfach nach drinnen! In unserer Backsteinscheune mit Teppichen und Kissen können Sie entspannt direkt bei Teddy, Elvis, Ricky, Micky, Freddy und Suri sitzen und sie füttern (Video: https://www.facebook.com/share/r/1EPSYJYUkz/).

2. DEZEMBER-AUFENTHALTE & RUHIGES SILVESTER (-15 % Stammgast-Vorteil + privates Alpaka-Treffen inklusive)
Wir haben noch freie Termine im Dezember (nur 8 Min. zur Gondelbahn in Świeradów-Zdrój) sowie für ein ruhiges, feuerwerksfreies Silvester in den Bergen.
• Als Stammgast erhalten Sie 15 % Rabatt bei Direktbuchung per Antwort auf diese E-Mail oder per WhatsApp (+48 695 545 330, nur 10 % Anzahlung): https://zagrodaalpakoterapii.com/de/stay

3. WEIHNACHTSGESCHENKE IN 2 MINUTEN (Sofort-PDF per E-Mail):
• Weihnachts-Geschenkgutscheine (ab 20 € / 100 PLN, 12 Monate gültig für Spaziergänge, Winterscheune & Übernachtungen): https://zagrodaalpakoterapii.com/de/vouchers
• Alpaka-Adoptionspakete (Bronze 149 PLN / Silver 349 PLN / Gold VIP 999 PLN inkl. Wochenendaufenthalt): https://zagrodaalpakoterapii.com/de/adopt

Wir wünschen Ihnen eine wunderbare Vorweihnachtszeit!

Herzliche Grüße
Dorota und Jan Fura
Zagroda Alpakoterapii
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp: +48 695 545 330
https://zagrodaalpakoterapii.com/de
```

**WhatsApp Message (`DE` — for `+49 151 41968816`):**
```text
Hallo Herr Kaufmann! 🦙🎄 Herzliche Grüße von Dorota und Jan aus der Zagroda Alpakoterapii in Orłowice. Für den Winter haben wir unsere gemütliche, mit Lichterketten beleuchtete Scheune mit Teppichen und Kissen eingerichtet, in der man auch bei Schnee oder Regen direkt bei den Alpakas sitzen kann (Video: https://www.facebook.com/share/r/1EPSYJYUkz/).

Für Sie als Stammgast bieten wir:
🏡 -15 % auf Dezember-Aufenthalte & ruhiges Silvester (ohne Feuerwerk!) bei Direktbuchung hier per WhatsApp.
🎁 Weihnachts-Geschenkgutscheine & Alpaka-Patenschaften als Sofort-PDF: https://zagrodaalpakoterapii.com/de/vouchers

Liebe Grüße aus dem Isergebirge! Dorota & Jan
```

---

#### 🇬🇧 ENGLISH (`EN`) — Email

**Email Subject:** `Christmas Gifts, Winter Stays & Our Cosy Indoor Alpaca Barn in Orłowice 🎄🦙 (-15% Returning Guest Offer)`
**To:** `svijithabraham@gmail.com`

**Email Body (`EN`):**
```text
Dear Vijith,

Warm greetings from Dorota and Jan Fura at Zagroda Alpakoterapii in Orłowice! We fondly remember your stay with us in August and wanted to share what we have prepared for this winter and Christmas season in the Izera Mountains:

1. NEW FOR WINTER: Our Cosy, Fairy-Lit Indoor Alpaca Barn (Included in Every Stay & Visit)
When mountain weather turns snowy or wet, our alpaca sessions move indoors! We have set up carpets, cushions, and warm lighting inside our brick barn where you can sit right alongside Teddy, Elvis, Ricky, Micky, Freddy, and Suri (Watch the video reel: https://www.facebook.com/share/r/1EPSYJYUkz/).

2. DECEMBER STAYS & PEACEFUL NEW YEAR'S EVE (-15% Returning Guest Discount + Free Private Alpaca Meet & Greet)
We still have rooms available in December (just 8 minutes from the Świeradów-Zdrój ski gondola) and for a peaceful, fireworks-free New Year's Eve in the mountains.
• As a returning guest, enjoy 15% off when booking directly by replying to this email or messaging us on WhatsApp (+48 695 545 330, only 10% deposit required): https://zagrodaalpakoterapii.com/en/stay

3. INSTANT CHRISTMAS GIFTS (Printable PDF in 2 Minutes):
• Christmas Gift Vouchers (from 100 PLN / 20 EUR, valid 12 months for alpaca walks, indoor barn visits, and farmhouse stays): https://zagrodaalpakoterapii.com/en/vouchers
• Symbolic 12-Month Alpaca Adoption Packages (Bronze 149 PLN / Silver 349 PLN / Gold VIP 999 PLN incl. weekend stay & handmade alpaca wool mascot): https://zagrodaalpakoterapii.com/en/adopt

Wishing you a wonderful pre-Christmas season!

Warm regards,
Dorota and Jan Fura
Zagroda Alpakoterapii
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp: +48 695 545 330
https://zagrodaalpakoterapii.com/en
```

---

## PART 2: Concrete Meta Winter Video & Voucher Ad Spec (`<= 50 PLN` CPA Cap & `150 PLN` Kill-Switch) — **LOCKED OPTION 2A (`2026-11-25`)**

### 2.1 Financial Guardrails & Automated Kill-Switch Rules (Mandatory Before Launch)

| Parameter | Locked Setting |
|---|---|
| **Meta Ad Account** | `act_2424973274198583` |
| **Meta Pixel** | `1054665503839276` (`InitiateCheckout` + `Purchase` fixed on `/vouchers`, `/adopt`, `/stay` prior to launch) |
| **Campaign Split (`30.00 PLN / day` Total)** | **Ad Set 1 (`15 PLN/day`)**: `Click-to-WhatsApp` (`+48 695 545 330`) for Day Visitors & Winter Stays · **Ad Set 2 (`15 PLN/day`)**: `Sales (Purchase)` → `/pl/vouchers` for Christmas Gift Vouchers & Adoptions |
| **Max Test Window / Spend Ceiling** | **`150.00 PLN` total spend** (`5` days @ `30 PLN/day`) |
| **Target CPA Ceiling** | **`<= 15.00 PLN` per WhatsApp conversation** (Ad Set 1) · **`<= 50.00 PLN` per completed `Purchase`** (Ad Set 2) |
| **Automated Kill-Switch Rule #1 (Mid-Point Gate at `75 PLN`)** | In Meta Ads Manager → *Automated Rules*: **`IF Ad Set 2 Spend >= 75.00 PLN AND InitiateCheckout < 2 THEN Turn Off Ad Set 2`** (and pause Ad Set 1 if `0` WhatsApp conversations after `75 PLN`). |
| **Automated Kill-Switch Rule #2 (Hard `150 PLN` Zero-Sale Kill-Switch)** | In Meta Ads Manager → *Automated Rules*: **`IF Campaign Lifetime Spend >= 150.00 PLN AND Purchases == 0 AND WhatsApp Bookings == 0 THEN Turn Off Campaign Immediately`**. Zero manual overrides. |
| **Continuation / Scaling Gate** | Campaign may only continue beyond `150 PLN` if `Purchases >= 3` (`CPA <= 50 PLN`) OR verified Stripe/WhatsApp revenue `>= 600 PLN` (`ROAS >= 4.0x`). |

---

### 2.2 Audience & Geo-Targeting Structure

- **Ad Set 1 (`PL — Day Visitors & Winter Stays via WhatsApp`, `15 PLN/day`):**
  - **Locations:** `Świeradów-Zdrój (+20 km)` *(people travelling/visiting in area)* + `Wrocław (+25 km)`, `Jelenia Góra (+25 km)`, `Legnica (+20 km)`, `Lubań / Bolesławiec / Zgorzelec (+20 km)`.
  - **Age:** `26–58`.
  - **Placements:** Instagram Reels, Facebook Reels, Facebook Feed, Instagram Feed (exclude Audience Network).
- **Ad Set 2 (`PL — Christmas Vouchers & Adoptions`, `15 PLN/day`):**
  - **Locations:** `Wrocław (+25 km)`, `Jelenia Góra (+25 km)`, `Legnica (+20 km)`, `Lubań / Bolesławiec / Zgorzelec (+20 km)`.
  - **Age:** `26–58`.
  - **Placements:** Instagram Reels, Facebook Reels, Facebook Feed, Instagram Feed (exclude Audience Network).
- *(CZ `cs/vouchers` & `cs/vylet` kept ready using the captionless clean master once PL test proves ROAS.)*

---

### 2.3 Creative Assets & Ad Copy (Authentic 14s Barn Video — No AI Barn Graphic)

- **Primary Visual Assets (Replacing AI `winter-barn.jpg`):**
  - **Ad Set 1 Video:** `cut1-visits-stays-9x16.mp4` (Reels/Stories) + `cut1-visits-stays-4x5.mp4` (Feed) — rendered from Dorota's 1080p barn master (`00:01.2–00:15.2`, shadow-lifted, warm acoustic track, Polish captions).
  - **Ad Set 2 Video:** `cut2-christmas-vouchers-9x16.mp4` (Reels/Stories) + `cut2-christmas-vouchers-4x5.mp4` (Feed).
  - **Authentic Static Backup:** [`public/images/press/2-Spacer-z-alpakami-w-lesie-Orlowice.jpg`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/public/images/press/2-Spacer-z-alpakami-w-lesie-Orlowice.jpg) + `barn-hero-still.jpg`.

#### Ad Creative 1A (`PL` — Day Visits & Winter Stays · Click-to-WhatsApp)
- **Primary Text (`PL`):**
  ```text
  Zimna pogoda w górach? W Zagrodzie Alpakoterapii w Orłowicach (8 min od Świeradowa-Zdroju) w deszcz czy śnieg zapraszamy do naszej przytulnej, oświetlonej lampkami stodoły, gdzie siedzicie w cieple tuż obok naszych 6 alpak! 🦙✨

  • Zimowe spacery z alpakami i spotkania pod dachem (dla gości indywidualnych i rodzin)
  • Kameralne pobyty zimowe i spokojny Sylwester bez fajerwerków (zadatek tylko 10%)

  👇 Napisz do nas bezpośrednio na WhatsApp (+48 695 545 330), a od razu sprawdzimy wolne godziny i pokoje!
  ```
- **Headline (`PL`):** `🦙 Zimowe spotkania z alpakami i pobyty w Orłowicach`
- **CTA Button:** `Wyślij wiadomość przez WhatsApp` (`Send WhatsApp Message`)

#### Ad Creative 1B (`PL` — Christmas Voucher + Adoption · `/pl/vouchers`)
- **Primary Text (`PL`):**
  ```text
  Szukasz prezentu pod choinkę, który daje prawdziwe emocje zamiast kolejnej rzeczy na półkę? 🎄🦙

  W Zagrodzie Alpakoterapii w Orłowicach (Góry Izerskie, 8 min od Świeradowa-Zdroju) nawet zimowa niepogoda nie psuje spotkań — w deszcz czy śnieg zapraszamy do naszej przytulnej, oświetlonej lampkami stodoły z dywanami i poduszkami, gdzie siedzicie w cieple tuż obok naszych 6 alpak! ✨

  🎁 Wybierz prezent gotowy do wydruku (imienny PDF na e-mail):
  • Świąteczny Voucher Podarunkowy (od 100 zł — ważny 12 miesięcy na spacery z alpakami, wizyty w zimowej stodole oraz noclegi)
  • Wirtualna Adopcja Alpaki na 12 miesięcy (od 149 zł — imienny certyfikat + spotkanie z wybraną alpaką na farmie)
  • Kameralne pobyty grudniowe i spokojny Sylwester w górach (zadatek tylko 10%)

  👇 Kliknij poniżej i zamów imienny voucher lub certyfikat od razu na swój e-mail:
  ```
- **Headline (`PL`):** `🎄 Voucher z Alpakami lub Adopcja pod Choinkę (PDF na e-mail)`
- **Description (`PL`):** `Ważny 12 miesięcy • Kryta zimowa stodoła w cenie • Orłowice k. Świeradowa`
- **CTA Button:** `Kup teraz` (`Shop Now`)
- **Destination URL (`PL`):** `https://zagrodaalpakoterapii.com/pl/vouchers?utm_source=meta_ads&utm_medium=paid_social&utm_campaign=w48_xmas_voucher_cap50`

---

## PART 3: Staged `COM-05` TVP3 Wrocław Follow-Up Email to Daniela Stadniczenko

- **Staged Draft Path**: [`F:\Project X\drafts\2026-11-18_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt`](file:///F:/Project%20X/drafts/2026-11-18_COM-05_TVP3_Wroclaw_Daniela_Stadniczenko_DRAFT.txt)
- **From**: `marketing@zagrodaalpakoterapii.com` *(or `jan@futuresolutionsjf.com` / `jeff@futuresolutionsjf.com` per Jan's preference; auto-CC `jeff@futuresolutionsjf.com`)*
- **To**: `sekretariat.wroclaw@tvp.pl` (Pani Daniela Stadniczenko — Sekretariat Programowy TVP3 Wrocław)
- **CC**: `fakty@tvp.pl`, `jeff@futuresolutionsjf.com`
- **Attachments Ready**:
  1. `barn-hero-still.jpg` *(Real winter-barn frame from Dorota's barn video — replaces AI graphic)*
  2. [`public/images/press/2-Spacer-z-alpakami-w-lesie-Orlowice.jpg`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/public/images/press/2-Spacer-z-alpakami-w-lesie-Orlowice.jpg) *(Real winter-coat forest walk in Orłowice)*
  3. [`public/images/adoption/alpaca-mascots.jpg`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/public/images/adoption/alpaca-mascots.jpg) *(Ręcznie wykonywane maskotki z prawdziwej wełny naszych alpak)*
  4. [`public/images/press/1-Dorota-Fura-Zagroda-Alpakoterapii-Orlowice.jpg`](file:///f:/Git%20Hub%20Projects/Zagroda_adoption/public/images/press/1-Dorota-Fura-Zagroda-Alpakoterapii-Orlowice.jpg) *(Dorota Fura z alpaką Teddy w Orłowicach)*
- **Subject**: `RE: Oaza spokoju w Orłowicach – zimowa stodoła alpakoterapii u stóp Świeradowa-Zdroju (zaproszenie dla ekipy TVP3 Wrocław)`

**Full Staged Email Text for Jan & Dorota Fura's Review:**
```text
Szanowna Pani Danielo,
Szanowni Państwo w Redakcji TVP3 Wrocław,

serdecznie dziękujemy za Pani odpowiedź z dnia 19 października ws. naszej informacji prasowej o Zagrodzie Alpakoterapii w Orłowicach koło Mirska (u podnóża Gór Izerskich, 6 km od Świeradowa-Zdroju).

Od czasu naszego październikowego kontaktu przygotowaliśmy w gospodarstwie coś wyjątkowego na sezon jesienno-zimowy i przedświąteczny, co może być bardzo wdzięcznym, ciepłym obrazkiem telewizyjnym dla widzów TVP3 Wrocław (np. do „Faktów”, „Faktów o Poranku” lub weekendowego pasma z regionu):

1. Zimowa Stodoła Alpakoterapii „pod dachem” (rozświetlona lampkami ceglana stodoła z dywanami i poduszkami)
Gdy w Górach Izerskich pada deszcz lub pierwszy śnieg, spotkania z dziećmi i gośćmi przenosimy do naszej historycznej, ceglanej stodoły. Wyłożyliśmy ją dywanami, poduszkami i sianem oraz oświetliliśmy ciepłymi lampkami — dzięki czemu goście siedzą w cieple bezpośrednio wśród sześciu alpak (Teddy, Elvis, Ricky, Micky, Freddy i Suri) oraz czterech minikózek (krótkie wideo z wnętrza stodoły: https://www.facebook.com/share/r/1EPSYJYUkz/).

2. Przedświąteczna pomoc na zimowe siano i ręcznie robione maskotki z wełny alpak
Aby utrzymać stado zimą bez masowej komercji, prowadzimy program wirtualnych adopcji alpak oraz tworzymy ręcznie wykończone miniatury poszczególnych alpak z ich własnego, strzyżonego na miejscu runa.

Moja żona, Dorota Fura (założycielka i opiekunka stada), bardzo chętnie ugości ekipę reporterską TVP3 Wrocław w dowolny dzień powszedni lub weekend w drugiej połowie listopada bądź przed Świętami w grudniu. Na miejscu można nagrać:
• spotkanie i karmienie alpak w rozświetlonej zimowej stodole,
• spacer ze stadem na tle panoramy Gór Izerskich,
• krótką rozmowę z Dorotą o tym, jak kontakt z alpakami pomaga dzieciom i dorosłym wyciszyć przedświąteczny stres.

W załączeniu przesyłam zdjęcie naszej nowej zimowej stodoły, ręcznie wykonywanych maskotek z alpakowej wełny oraz zdjęcie Doroty z alpaką Teddy.

Będziemy zaszczyceni, jeśli zechcą Państwo nas odwiedzić z kamerą.

Z wyrazami szacunku i ciepłymi pozdrowieniami z Gór Izerskich,

Dorota Fura i Jan Fura
Zagroda Alpakoterapii (FutureSolutions Jan Fura)
Orłowice 24, 59-630 Mirsk
Tel. / WhatsApp (Dorota i goście): +48 695 545 330
Tel. (Jan): +48 451 203 869
Strona: https://zagrodaalpakoterapii.com/pl
Wideo ze stodoły: https://www.facebook.com/share/r/1EPSYJYUkz/
```
