-- M0 skeleton. The demo shop does not write these tables.
-- Signed-in shops will use them from the next database pass.

create extension if not exists pgcrypto;

create table if not exists profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  ui_language text not null default 'en',
  reply_language text not null default 'en',
  created_at timestamptz not null default now()
);

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  trade_name text not null,
  legal_name text,
  state_code text not null,
  gst_scheme text not null default 'composition',
  gstin text,
  is_demo boolean not null default false,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists business_members (
  business_id uuid not null references businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'staff', 'accountant')),
  status text not null default 'active',
  primary key (business_id, user_id)
);

create or replace function auth_business_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select business_id
  from business_members
  where user_id = auth.uid()
    and status = 'active';
$$;

alter table businesses enable row level security;
alter table business_members enable row level security;
alter table profiles enable row level security;

create policy businesses_select on businesses
  for select to authenticated
  using (id in (select auth_business_ids()));

create policy members_select on business_members
  for select to authenticated
  using (business_id in (select auth_business_ids()));

create policy profiles_select on profiles
  for select to authenticated
  using (user_id = auth.uid());

revoke insert, update, delete on businesses from authenticated;
revoke insert, update, delete on business_members from authenticated;
