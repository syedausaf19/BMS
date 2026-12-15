# BMS v22 — Segment / module tabs (15 Dec 2026)

Order: BMS kholte hi main page par sab segment/module tabs — customer exact
apna purpose choose kare, usi ke tools khul jayein, confuse na ho.

## Kya change hua
- `index.html` (hero ke foran baad) + `dashboard.html` (welcome ke neeche,
  stats se pehle): 16 module tabs/cards — icon + naam + 1 line purpose,
  saaf grid alignment, maujooda theme variables (`--bms-button/--bms-card/
  --bms-heading/--bms-bg1`), mobile par 2-column.
- Upar segment-first pill: "First choose your business type — only relevant
  modules show" → `/modules.html` (existing segment select-first waisa hi,
  koi takrao nahi; tabs kuch hide nahi karte).
- Neeche honest note: FBR e-invoicing, bank feeds, barcode/card/biometric
  hardware = Coming Soon (connection phase). Koi jhoota live nahi.
- 36 naye `segtab_*` labels `lang.js` ke 15 languages me (en/ur/ar/fa/hi/bn/
  es/fr/pt/tr/id/zh/ru/de/ja), existing `data-i18n` pattern.
- Deep links: Expense → `accounting.html#expenses` (Expenses tab khulta hai),
  Leave/Shift → `hrms.html#leave` (Leave tab; shift roster neeche panel),
  Supplier/Purchase → `inventory.html#bms17Inventory` (PO → GRN panel),
  Quotation → `campaigns.html#bms18Sales` (quotation panel).
- Index ki purani line theek ki: "Shift rosters: Coming Soon" →
  "Shift roster included; biometric device: Coming Soon" (roster bms17 me hai).
- Version: `sw.js` cache `bms-v22`, saare `?v=bms21` → `?v=bms22`.
- CMS bilkul change nahi. Koi SQL nahi.

## Tab → page mapping
HRMS→hrms.html · Payroll→payroll.html · Accounting/Billing→accounting.html ·
Inventory→inventory.html · POS→pos.html · Booking→booking.html ·
Support Desk→support-desk.html · Reports→reports.html ·
Multi-branch→branches.html · Supplier/Purchase→inventory.html#bms17Inventory ·
Quotation→campaigns.html#bms18Sales · Expense→accounting.html#expenses ·
Leave/Shift→hrms.html#leave · QR Menu→qr-menu.html · Loyalty→loyalty.html ·
E-Sign→esign.html

## Test (mock/syntax, 15 Dec)
- Dono pages par 16/16 tab links existing files se match — PASS, dead link nahi.
- Anchor panels source me maujood (bms17Inventory/bms18Sales) + hash handlers — PASS.
- `node --check` saari JS files + modified pages ke inline scripts — PASS.
- lang.js parse: 15 languages × 36 segtab keys, koi missing nahi — PASS.
- Zip flat verify neeche report me.

## Upload
Flat zip ke saare files BMS repo root me upload/replace, phir hard refresh.
SQL koi nahi chalana.
