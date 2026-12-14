-- Branleash Link v1 — one account / data-flow handoffs for SCMS, SCCMS, GADMS, BMS, CMS
-- Run ONCE in Supabase > SQL Editor. Safe to re-run. No data is deleted. No passwords/tokens stored.
create table if not exists public.branleash_handoffs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  from_app text not null check (from_app in ('SCMS','SCCMS','GADMS','BMS','CMS')),
  to_app text not null check (to_app in ('SCMS','SCCMS','GADMS','BMS','CMS')),
  kind text not null default 'handoff',
  title text not null,
  detail text not null default '',
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'waiting' check (status in ('waiting','approved','done','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists branleash_handoffs_business_idx on public.branleash_handoffs(business_id, to_app, status, created_at desc);
alter table public.branleash_handoffs enable row level security;
alter table public.branleash_handoffs force row level security;
revoke all on public.branleash_handoffs from anon;
grant select, insert, update, delete on public.branleash_handoffs to authenticated;
grant all on public.branleash_handoffs to service_role;
drop policy if exists branleash_handoffs_own on public.branleash_handoffs;
create policy branleash_handoffs_own on public.branleash_handoffs for all to authenticated
  using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));
