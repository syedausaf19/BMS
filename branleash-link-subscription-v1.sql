-- Branleash Link + Per-Software Subscription v1
-- SCMS, SCCMS, GADMS, BMS, CMS: one account, linked handoffs, and a
-- separate subscription row per software (jis software ki subscription,
-- wahi khulega; baaki Hub me lock + Subscribe button).
-- Run ONCE in Supabase > SQL Editor. Safe to re-run (idempotent).
-- No data is deleted. No passwords/tokens stored.
-- Requires the existing public.businesses table and public.my_business_ids()
-- helper (already used by Branleash RLS policies).

-- ---------------------------------------------------------------------------
-- 1) Branleash handoffs (same as branleash-link-v1.sql)
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 2) Per-software subscriptions: one row per business per software.
--    Checkout upserts only its own app row, so subscribing to one software
--    never opens the other four.
-- ---------------------------------------------------------------------------
create table if not exists public.software_subscriptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  app text not null check (app in ('SCMS','SCCMS','GADMS','BMS','CMS')),
  plan text not null default 'base',
  status text not null default 'trial' check (status in ('trial','active','expired','cancelled')),
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, app)
);

-- If the table already existed without the unique key, add it once.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'software_subscriptions_business_app_key'
      and conrelid = 'public.software_subscriptions'::regclass
  ) and not exists (
    select 1 from pg_constraint
    where conrelid = 'public.software_subscriptions'::regclass
      and contype = 'u'
  ) then
    alter table public.software_subscriptions
      add constraint software_subscriptions_business_app_key unique (business_id, app);
  end if;
end $$;

create index if not exists software_subscriptions_business_idx
  on public.software_subscriptions(business_id, app, status, expires_at);

-- Keep updated_at fresh on every change.
create or replace function public.branleash_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists software_subscriptions_touch on public.software_subscriptions;
create trigger software_subscriptions_touch
  before update on public.software_subscriptions
  for each row execute function public.branleash_touch_updated_at();

alter table public.software_subscriptions enable row level security;
alter table public.software_subscriptions force row level security;
revoke all on public.software_subscriptions from anon;
grant select, insert, update on public.software_subscriptions to authenticated;
grant all on public.software_subscriptions to service_role;

drop policy if exists software_subscriptions_select_own on public.software_subscriptions;
create policy software_subscriptions_select_own on public.software_subscriptions
  for select to authenticated
  using (business_id in (select public.my_business_ids()));

drop policy if exists software_subscriptions_insert_own on public.software_subscriptions;
create policy software_subscriptions_insert_own on public.software_subscriptions
  for insert to authenticated
  with check (business_id in (select public.my_business_ids()));

drop policy if exists software_subscriptions_update_own on public.software_subscriptions;
create policy software_subscriptions_update_own on public.software_subscriptions
  for update to authenticated
  using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

-- Note: until a payment processor is connected, checkout writes
-- status='trial' with expires_at = start + 14 days for the ordered software
-- only (the billing order itself stays 'pending'). When payments go live,
-- the payment webhook (service_role) will set status='active' and the real
-- expiry; expired/cancelled rows lock that software again in the Hub.
