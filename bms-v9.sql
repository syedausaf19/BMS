-- ============================================================================
-- BMS v9 — Branleash (head brand) · BMS Business Management, HiFive Matrix.
-- Database setup v9 (full v5 schema + v9 hardening at the end) — idempotent: safe to re-run in the Supabase SQL editor.
-- WHERE TO RUN: the SAME Supabase project as Branleash/SCMS/SCCMS
--   (project "marketing-outreach"), AFTER Branleash base tables exist
--   (businesses, team_members, contacts, settings). Do NOT use a new project.
-- KEEPS all 23 bms_* tables and v4 sync columns: client_id (browser
--   localStorage dedupe key, unique per business) on every sync table, plus
--   payroll bonus/working_days/gross_pay, invoices items_json, tickets
--   messages_json, leads notes/followup_date, deals followup_date,
--   branches city/phone. Browser modules work offline in localStorage and
--   upsert here when the customer is signed in.
-- RLS own-business via public.my_business_ids() on every bms_* table.
-- NO PRICES HARD-CODED: per-module prices (bms_module_<slug>_price), bundle
--   discount (bms_bundle_discount_pct) and package prices live in settings,
--   owner-adjustable in the separate Owner Panel (no admin panel in BMS).
--   This file seeds no price value.
-- HONEST STATUS: schema-ready is not engine-live. FBR e-invoicing, bank
--   feeds/payouts, biometric attendance, barcode scan, card terminal and
--   channel ticket intake stay Coming Soon in the UI until connected.
--   Wallet/payment deduction stays server-enforced (service_role / Edge
--   Function) before real money moves.
-- ============================================================================

-- ============================================================================
-- BMS (Business Management System) — HiFive Matrix, Product 2 of 6
-- bms-v4.sql — idempotent: safe to run again and again in Supabase SQL Editor.
-- Run AFTER the Branleash base tables exist (businesses, team_members, contacts,
-- messages, settings). Creates ONLY new bms_* tables + RLS + the business
-- segment column, nothing else. Re-running changes nothing.
-- No secrets in this file. Prices are never hard-coded here (owner-adjustable
-- via the settings table, as in Branleash; BMS prices stay unset until the
-- owner sets them in Owner Panel — the Subscription page then shows them).
-- Product plan: BMS Product Plan 11 Dec 2026, Phases 1–4.
--   Phase 1: products, inventory, purchases, sales/invoices, expenses, dashboard
--   Phase 2: customer/supplier ledger, receivables ageing, reminders (approval)
--   Phase 3: staff, attendance, leave, payroll, team roles
--   Phase 4: segment packs (retail, pharmacy, restaurant, salon, clinic,
--            distribution, manufacturing-lite, agency/professional)
-- ============================================================================

-- 0) Helper: the caller's own business ids (same pattern as Branleash/CMS).
--    Security definer so RLS policies never recurse through businesses/team_members.
create or replace function public.my_business_ids()
returns setof uuid
language sql
security definer
stable
set search_path = public
as $$
  select id from public.businesses where auth_user_id = auth.uid()
  union
  select business_id from public.team_members where auth_user_id = auth.uid()
$$;

-- 0b) Shared updated_at trigger helper
create or replace function public.bms_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 0c) Segment on the business itself (set by KYC sector at signup, or in Owner Panel).
--     One of: retail, pharmacy, restaurant, salon, clinic, distribution,
--     manufacturing, agency. Hospital is not a clinic: the segment decides
--     which modules, words and reports the business sees.
alter table public.businesses
  add column if not exists bms_segment text not null default 'retail';

-- 0d) Ledger fields on the shared contacts table (Branleash contacts become
--     BMS customers/suppliers; consent and opt-in status travel with them).
alter table public.contacts
  add column if not exists party_type text not null default 'customer',
  add column if not exists credit_limit numeric not null default 0;

-- ============================================================================
-- 1) bms_products — products AND services. Services have is_service = true
--    and no stock. One row per business; barcode is unique per business.
-- ============================================================================
create table if not exists public.bms_products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '',
  category text not null default '',
  barcode text not null default '',
  unit text not null default 'pcs',
  cost_price numeric not null default 0,
  sale_price numeric not null default 0,
  tax_rate numeric not null default 0,
  stock_qty numeric not null default 0,
  reorder_level numeric not null default 0,
  is_service boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists bms_products_business_barcode_idx
  on public.bms_products (business_id, barcode) where barcode <> '';
create index if not exists bms_products_business_idx on public.bms_products (business_id, created_at desc);
create index if not exists bms_products_business_name_idx on public.bms_products (business_id, name);
create index if not exists bms_products_low_stock_idx on public.bms_products (business_id, stock_qty, reorder_level);
drop trigger if exists bms_products_touch on public.bms_products;
create trigger bms_products_touch before update on public.bms_products
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 2) bms_invoices — sales invoices and POS bills (channel = pos / invoice /
--    appointment). paid_amount < total means partly paid or unpaid; the
--    balance is total - paid_amount. Stock is reduced when items are saved.
-- ============================================================================
create table if not exists public.bms_invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  invoice_no text not null default '',
  customer_name text not null default '',
  customer_phone text not null default '',
  sale_date date not null default current_date,
  due_date date,
  subtotal numeric not null default 0,
  discount numeric not null default 0,
  tax numeric not null default 0,
  total numeric not null default 0,
  paid_amount numeric not null default 0,
  payment_method text not null default 'cash',
  status text not null default 'unpaid',
  channel text not null default 'invoice',
  staff_name text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bms_invoices_business_idx on public.bms_invoices (business_id, sale_date desc);
create index if not exists bms_invoices_business_no_idx on public.bms_invoices (business_id, invoice_no);
create index if not exists bms_invoices_business_customer_idx on public.bms_invoices (business_id, customer_name);
drop trigger if exists bms_invoices_touch on public.bms_invoices;
create trigger bms_invoices_touch before update on public.bms_invoices
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 3) bms_invoice_items — one row per product on an invoice.
-- ============================================================================
create table if not exists public.bms_invoice_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  invoice_id uuid not null references public.bms_invoices(id) on delete cascade,
  product_id uuid references public.bms_products(id) on delete set null,
  product_name text not null default '',
  qty numeric not null default 1,
  unit_price numeric not null default 0,
  line_total numeric not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists bms_invoice_items_invoice_idx on public.bms_invoice_items (invoice_id);
create index if not exists bms_invoice_items_product_idx on public.bms_invoice_items (business_id, product_id);

-- ============================================================================
-- 4) bms_purchases — supplier purchases (money out). status mirrors invoices.
-- ============================================================================
create table if not exists public.bms_purchases (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  supplier_name text not null default '',
  invoice_no text not null default '',
  purchase_date date not null default current_date,
  subtotal numeric not null default 0,
  tax numeric not null default 0,
  total numeric not null default 0,
  paid_amount numeric not null default 0,
  status text not null default 'unpaid',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bms_purchases_business_idx on public.bms_purchases (business_id, purchase_date desc);
create index if not exists bms_purchases_business_supplier_idx on public.bms_purchases (business_id, supplier_name);
drop trigger if exists bms_purchases_touch on public.bms_purchases;
create trigger bms_purchases_touch before update on public.bms_purchases
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 5) bms_purchase_items — one row per product on a purchase.
-- ============================================================================
create table if not exists public.bms_purchase_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  purchase_id uuid not null references public.bms_purchases(id) on delete cascade,
  product_id uuid references public.bms_products(id) on delete set null,
  product_name text not null default '',
  qty numeric not null default 1,
  unit_cost numeric not null default 0,
  line_total numeric not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists bms_purchase_items_purchase_idx on public.bms_purchase_items (purchase_id);

-- ============================================================================
-- 6) bms_expenses — rent, utilities, salaries, transport, marketing, repairs.
-- ============================================================================
create table if not exists public.bms_expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  category text not null default 'Other',
  description text not null default '',
  amount numeric not null default 0,
  expense_date date not null default current_date,
  paid_from text not null default 'cash',
  reference text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bms_expenses_business_idx on public.bms_expenses (business_id, expense_date desc);
create index if not exists bms_expenses_business_cat_idx on public.bms_expenses (business_id, category);
drop trigger if exists bms_expenses_touch on public.bms_expenses;
create trigger bms_expenses_touch before update on public.bms_expenses
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 7) bms_stock_moves — audit trail for every stock change (in / out / adjust).
--    The app updates bms_products.stock_qty and writes one row here.
-- ============================================================================
create table if not exists public.bms_stock_moves (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  product_id uuid references public.bms_products(id) on delete set null,
  product_name text not null default '',
  move_type text not null default 'adjust',
  qty numeric not null default 0,
  reason text not null default '',
  ref_no text not null default '',
  branch text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists bms_stock_moves_business_idx on public.bms_stock_moves (business_id, created_at desc);
create index if not exists bms_stock_moves_product_idx on public.bms_stock_moves (business_id, product_id);

-- ============================================================================
-- 8) bms_reminders — payment reminders. status: pending -> approved -> sent
--    (or rejected). NOTHING is sent without owner approval; the app only
--    queues, the owner approves, then WhatsApp/email sends.
-- ============================================================================
create table if not exists public.bms_reminders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  contact_name text not null default '',
  contact_phone text not null default '',
  invoice_id uuid references public.bms_invoices(id) on delete set null,
  invoice_no text not null default '',
  amount numeric not null default 0,
  channel text not null default 'whatsapp',
  message text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bms_reminders_business_idx on public.bms_reminders (business_id, created_at desc);
create index if not exists bms_reminders_business_status_idx on public.bms_reminders (business_id, status);
drop trigger if exists bms_reminders_touch on public.bms_reminders;
create trigger bms_reminders_touch before update on public.bms_reminders
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 9) bms_attendance — one row per staff member per day.
--    member_id is the team_members row id (local staff use the same id).
-- ============================================================================
create table if not exists public.bms_attendance (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  member_id text not null default '',
  member_name text not null default '',
  att_date date not null default current_date,
  status text not null default 'present',
  check_in text not null default '',
  check_out text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists bms_attendance_business_member_date_idx
  on public.bms_attendance (business_id, member_id, att_date);
create index if not exists bms_attendance_business_date_idx on public.bms_attendance (business_id, att_date desc);
drop trigger if exists bms_attendance_touch on public.bms_attendance;
create trigger bms_attendance_touch before update on public.bms_attendance
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 10) bms_leave — leave requests (pending / approved / rejected).
-- ============================================================================
create table if not exists public.bms_leave (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  member_id text not null default '',
  member_name text not null default '',
  from_date date not null default current_date,
  to_date date not null default current_date,
  reason text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bms_leave_business_idx on public.bms_leave (business_id, from_date desc);
drop trigger if exists bms_leave_touch on public.bms_leave;
create trigger bms_leave_touch before update on public.bms_leave
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 11) bms_payroll — one row per staff member per month. net_pay is
--     base_salary minus deductions; deductions come from attendance
--     (unpaid absence days) and are shown, never hidden.
-- ============================================================================
create table if not exists public.bms_payroll (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  member_id text not null default '',
  member_name text not null default '',
  month text not null default '',
  base_salary numeric not null default 0,
  present_days integer not null default 0,
  deductions numeric not null default 0,
  net_pay numeric not null default 0,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists bms_payroll_business_member_month_idx
  on public.bms_payroll (business_id, member_id, month);
create index if not exists bms_payroll_business_month_idx on public.bms_payroll (business_id, month desc);
drop trigger if exists bms_payroll_touch on public.bms_payroll;
create trigger bms_payroll_touch before update on public.bms_payroll
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 12) bms_appointments — bookings for salon, clinic, restaurant and services.
--     status: booked / completed / cancelled / no_show. Completing an
--     appointment with a price creates its invoice (app-side).
--     CLINIC RULE: BMS handles billing and operations only. Patient records,
--     notes and prescriptions stay in LocMedic, with doctor approval.
-- ============================================================================
create table if not exists public.bms_appointments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_name text not null default '',
  customer_phone text not null default '',
  service_name text not null default '',
  staff_name text not null default '',
  appt_date date not null default current_date,
  appt_time text not null default '10:00',
  status text not null default 'booked',
  notes text not null default '',
  price numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bms_appointments_business_idx on public.bms_appointments (business_id, appt_date, appt_time);
create index if not exists bms_appointments_business_status_idx on public.bms_appointments (business_id, status);
drop trigger if exists bms_appointments_touch on public.bms_appointments;
create trigger bms_appointments_touch before update on public.bms_appointments
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 13) bms_branches — warehouses / branches per business (multi-branch).
-- ============================================================================
create table if not exists public.bms_branches (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '',
  branch_type text not null default 'branch',
  address text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bms_branches_business_idx on public.bms_branches (business_id, created_at desc);
drop trigger if exists bms_branches_touch on public.bms_branches;
create trigger bms_branches_touch before update on public.bms_branches
  for each row execute function public.bms_touch_updated_at();

-- ============================================================================
-- 14) bms_audit_log — who did what (product added, invoice created, stock
--     adjusted, reminder approved). Owner Owner Panel can review it.
-- ============================================================================
create table if not exists public.bms_audit_log (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  actor text not null default '',
  action text not null default '',
  details text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists bms_audit_log_business_idx on public.bms_audit_log (business_id, created_at desc);

-- ============================================================================
-- 15) RLS — per-business isolation, same my_business_ids() pattern as Branleash.
-- ============================================================================
alter table public.bms_products enable row level security;
alter table public.bms_invoices enable row level security;
alter table public.bms_invoice_items enable row level security;
alter table public.bms_purchases enable row level security;
alter table public.bms_purchase_items enable row level security;
alter table public.bms_expenses enable row level security;
alter table public.bms_stock_moves enable row level security;
alter table public.bms_reminders enable row level security;
alter table public.bms_attendance enable row level security;
alter table public.bms_leave enable row level security;
alter table public.bms_payroll enable row level security;
alter table public.bms_appointments enable row level security;
alter table public.bms_branches enable row level security;
alter table public.bms_audit_log enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'bms_products','bms_invoices','bms_invoice_items','bms_purchases',
    'bms_purchase_items','bms_expenses','bms_stock_moves','bms_reminders',
    'bms_attendance','bms_leave','bms_payroll','bms_appointments',
    'bms_branches','bms_audit_log'
  ] loop
    execute format(
      'drop policy if exists "own business rows" on public.%I',
      t);
    execute format(
      'create policy "own business rows" on public.%I for all using (business_id in (select public.my_business_ids())) with check (business_id in (select public.my_business_ids()))',
      t);
  end loop;
end $$;

-- ============================================================================
-- 16) Seed segment-pack switches (idempotent: only inserts missing keys).
--     Prices are NOT seeded here — the owner sets them in Owner Panel first.
-- ============================================================================
insert into public.settings (key, value)
select k, 'on' from (values
  ('bms_seg_retail_enabled'), ('bms_seg_pharmacy_enabled'),
  ('bms_seg_restaurant_enabled'), ('bms_seg_salon_enabled'),
  ('bms_seg_clinic_enabled'), ('bms_seg_distribution_enabled'),
  ('bms_seg_manufacturing_enabled'), ('bms_seg_agency_enabled')
) as s(k)
where not exists (select 1 from public.settings where settings.key = s.k);

-- ============================================================================
-- Done. Verify with:
--   select table_name from information_schema.tables
--   where table_schema='public' and table_name like 'bms\_%';
--   select key, value from public.settings where key like 'bms\_%';
-- ============================================================================


-- ============================================================================
-- v3 ADDITIONS (12 Dec 2026): HRMS, Accounting, Support Desk, CRM-lite,
-- module/segment switches, payroll items + grants for every bms_* table.
-- ============================================================================
create table if not exists public.bms_employees (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  full_name text not null default '', department text not null default '',
  job_title text not null default '', phone text not null default '',
  monthly_salary numeric not null default 0, status text not null default 'active',
  branch_id uuid references public.bms_branches(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bms_accounts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  code text not null default '', name text not null default '',
  account_type text not null default 'asset',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bms_journal_entries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  entry_date date, narration text not null default '',
  debit_account text not null default '', credit_account text not null default '',
  amount numeric not null default 0, branch_id uuid references public.bms_branches(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bms_tickets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_name text not null default '', subject text not null default '',
  priority text not null default 'normal', status text not null default 'open',
  assigned_to text not null default '', channel text not null default 'manual',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bms_ticket_messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  ticket_id uuid references public.bms_tickets(id) on delete cascade,
  sender text not null default '', body text not null default '',
  approved boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bms_leads (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '', phone text not null default '',
  source text not null default '', status text not null default 'new',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bms_deals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  title text not null default '', customer_name text not null default '',
  value numeric not null default 0, stage text not null default 'new',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bms_module_settings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  module_slug text not null, enabled boolean not null default true,
  segment text not null default 'retail',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (business_id, module_slug)
);
create table if not exists public.bms_payroll_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  payroll_id uuid references public.bms_payroll(id) on delete cascade,
  label text not null default '', amount numeric not null default 0,
  item_type text not null default 'allowance',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists bms_employees_business_idx on public.bms_employees (business_id);
create index if not exists bms_accounts_business_idx on public.bms_accounts (business_id);
create index if not exists bms_journal_business_idx on public.bms_journal_entries (business_id, entry_date desc);
create index if not exists bms_tickets_business_status_idx on public.bms_tickets (business_id, status);
create index if not exists bms_leads_business_status_idx on public.bms_leads (business_id, status);
create index if not exists bms_deals_business_stage_idx on public.bms_deals (business_id, stage);

-- RLS + policies + grants for ALL bms_* tables (v2 + v3), idempotent.
do $$
declare t text;
begin
  foreach t in array array[
    'bms_products','bms_invoices','bms_invoice_items','bms_purchases',
    'bms_purchase_items','bms_expenses','bms_stock_moves','bms_reminders',
    'bms_attendance','bms_leave','bms_payroll','bms_appointments',
    'bms_branches','bms_audit_log','bms_employees','bms_accounts',
    'bms_journal_entries','bms_tickets','bms_ticket_messages','bms_leads',
    'bms_deals','bms_module_settings','bms_payroll_items'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own business rows" on public.%I', t);
    execute format('create policy "own business rows" on public.%I for all using (business_id in (select public.my_business_ids())) with check (business_id in (select public.my_business_ids()))', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Done. Verify: select count(*) from information_schema.tables
--   where table_schema='public' and table_name like 'bms\_%';  -- expect 23

-- ============================================================================
-- v4 SYNC COLUMNS — browser localStorage <-> Supabase upsert dedupe.
-- client_id is generated on the device; (business_id, client_id) is unique
-- so re-syncing the same record updates it instead of duplicating it.
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'bms_products','bms_invoices','bms_expenses','bms_stock_moves',
    'bms_attendance','bms_leave','bms_payroll','bms_appointments',
    'bms_branches','bms_employees','bms_accounts','bms_journal_entries',
    'bms_tickets','bms_leads','bms_deals'
  ] loop
    execute format('alter table public.%I add column if not exists client_id text', t);
    execute format('create unique index if not exists %I on public.%I (business_id, client_id) where client_id is not null',
                   t || '_business_client_idx', t);
  end loop;
end $$;

-- v4 extra fields used by the working browser modules
alter table public.bms_payroll
  add column if not exists working_days integer not null default 26,
  add column if not exists bonus numeric not null default 0,
  add column if not exists gross_pay numeric not null default 0;
alter table public.bms_invoices
  add column if not exists items_json text not null default '[]';
alter table public.bms_tickets
  add column if not exists messages_json text not null default '[]';
alter table public.bms_leads
  add column if not exists notes text not null default '',
  add column if not exists followup_date date;
alter table public.bms_deals
  add column if not exists followup_date date;
alter table public.bms_branches
  add column if not exists city text not null default '',
  add column if not exists phone text not null default '';

-- ============================================================================
-- v4 RLS RE-ASSERT — every bms_* table: own-business only, no exceptions.
-- Safe to re-run: policies are dropped and recreated.
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'bms_products','bms_invoices','bms_invoice_items','bms_purchases',
    'bms_purchase_items','bms_expenses','bms_stock_moves','bms_reminders',
    'bms_attendance','bms_leave','bms_payroll','bms_appointments',
    'bms_branches','bms_audit_log','bms_employees','bms_accounts',
    'bms_journal_entries','bms_tickets','bms_ticket_messages','bms_leads',
    'bms_deals','bms_module_settings','bms_payroll_items'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own business rows" on public.%I', t);
    execute format('create policy "own business rows" on public.%I for all '
                   'using (business_id in (select public.my_business_ids())) '
                   'with check (business_id in (select public.my_business_ids()))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- ============================================================================
-- v5 HARDENING (14 Dec 2026) — safe to re-run, changes no existing data.
-- 1) anon gets nothing on bms_* (browser uses authenticated + RLS only).
-- 2) FORCE row level security so even the table owner path respects policies
--    (service_role still bypasses by design for server-side jobs).
-- 3) updated_at touch triggers on the v3 tables that were missing them.
-- 4) Non-negative money/quantity checks, added NOT VALID so old rows can
--    never block the migration; new/updated rows are checked immediately.
-- 5) Audit log is append-only for customers (no update/delete).
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'bms_products','bms_invoices','bms_invoice_items','bms_purchases',
    'bms_purchase_items','bms_expenses','bms_stock_moves','bms_reminders',
    'bms_attendance','bms_leave','bms_payroll','bms_appointments',
    'bms_branches','bms_audit_log','bms_employees','bms_accounts',
    'bms_journal_entries','bms_tickets','bms_ticket_messages','bms_leads',
    'bms_deals','bms_module_settings','bms_payroll_items'
  ] loop
    execute format('revoke all on public.%I from anon', t);
    execute format('alter table public.%I force row level security', t);
    execute format('alter table public.%I add column if not exists updated_at timestamptz not null default now()', t);
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.bms_touch_updated_at()', t || '_touch', t);
  end loop;
end $$;

revoke update, delete on public.bms_audit_log from authenticated;

do $$
declare c record;
begin
  for c in
    select * from (values
      ('bms_products','cost_price'),('bms_products','sale_price'),
      ('bms_products','tax_rate'),('bms_products','stock_qty'),
      ('bms_products','reorder_level'),
      ('bms_invoices','subtotal'),('bms_invoices','discount'),
      ('bms_invoices','tax'),('bms_invoices','total'),
      ('bms_invoices','paid_amount'),
      ('bms_expenses','amount'),('bms_employees','monthly_salary'),
      ('bms_payroll','base_salary'),('bms_payroll','bonus'),
      ('bms_payroll','deductions'),('bms_payroll','gross_pay'),
      ('bms_payroll','net_pay'),('bms_deals','value'),
      ('bms_journal_entries','amount'),('bms_appointments','price')
    ) as v(tbl, col)
  loop
    if not exists (select 1 from pg_constraint
                   where conname = c.tbl || '_' || c.col || '_nonneg') then
      execute format('alter table public.%I add constraint %I check (%I >= 0) not valid',
                     c.tbl, c.tbl || '_' || c.col || '_nonneg', c.col);
    end if;
  end loop;
end $$;

-- Verify v5: expect 23 tables, RLS forced, no anon grants.
--   select count(*) from information_schema.tables
--     where table_schema='public' and table_name like 'bms\_%';
--   select relname, relforcerowsecurity from pg_class
--     where relname like 'bms\_%' and relkind='r';

-- ============================================================================
-- BMS v9 additions (14 Dec 2026) — idempotent, safe to re-run.
-- 1) Reporting indexes: receivables ageing, ticket queue, lead follow-ups,
--    appointment day view, attendance/payroll month view.
-- 2) Re-assert: every bms_* table has RLS enabled+forced, anon revoked,
--    own-business policy present (covers any table added later).
-- 3) Module badges are owner settings, never hard-coded:
--      bms_module_<slug>_badge  in ('free','premium','credits','coming_soon')
--      bms_module_<slug>_price  per-month price (owner sets in Owner Panel)
--      bms_bundle_discount_pct  bundle discount percent
--    This file seeds NO price and NO badge value.
-- HONEST STATUS: FBR e-invoicing, bank feeds, biometric attendance, barcode
-- scan and card terminal stay Coming Soon until connected after company
-- registration and provider approval.
-- ============================================================================
create index if not exists bms_invoices_receivables_idx
  on public.bms_invoices (business_id, status, due_date);
create index if not exists bms_tickets_queue_idx
  on public.bms_tickets (business_id, status, priority, created_at desc);
create index if not exists bms_leads_followup_idx
  on public.bms_leads (business_id, followup_date, status);
create index if not exists bms_appointments_day_idx
  on public.bms_appointments (business_id, appt_date, status);
create index if not exists bms_attendance_member_month_idx
  on public.bms_attendance (business_id, member_id, att_date);
create index if not exists bms_payroll_month_idx
  on public.bms_payroll (business_id, month, status);
create index if not exists bms_stock_moves_product_idx
  on public.bms_stock_moves (business_id, product_name, created_at desc);

do $$
declare t text;
begin
  for t in
    select table_name from information_schema.tables
    where table_schema = 'public' and table_name like 'bms\_%' escape '\'
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon', t);
    if not exists (select 1 from pg_policies
                   where schemaname = 'public' and tablename = t
                     and policyname = 'own business rows') then
      execute format('create policy "own business rows" on public.%I for all '
                     || 'using (business_id in (select public.my_business_ids())) '
                     || 'with check (business_id in (select public.my_business_ids()))', t);
    end if;
  end loop;
end $$;

-- Verify v9: expect every row true / 0 anon grants.
--   select relname, relrowsecurity, relforcerowsecurity from pg_class
--     where relname like 'bms\_%' and relkind = 'r' order by 1;
--   select count(*) from information_schema.role_table_grants
--     where grantee = 'anon' and table_name like 'bms\_%';
