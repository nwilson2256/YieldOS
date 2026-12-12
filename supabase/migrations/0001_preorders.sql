create extension if not exists pgcrypto;

create table if not exists public.preorder_orders (
  square_order_id text primary key,
  location_id text not null,
  customer_id text,
  customer_name text not null default 'Customer not listed',
  customer_phone text,
  customer_email text,
  pickup_at timestamptz not null,
  source text not null default 'Square',
  state text not null default 'OPEN',
  fulfillment_state text,
  order_note text,
  items jsonb not null default '[]'::jsonb,
  raw_order jsonb not null default '{}'::jsonb,
  square_updated_at timestamptz,
  imported_at timestamptz not null default now(),
  production_status text not null default 'NEW' check (production_status in ('NEW','ACKNOWLEDGED','IN_PRODUCTION','READY','PICKED_UP')),
  acknowledged_at timestamptz,
  ready_at timestamptz,
  picked_up_at timestamptz,
  status_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists preorder_orders_pickup_at_idx on public.preorder_orders (pickup_at);
create index if not exists preorder_orders_production_status_idx on public.preorder_orders (production_status);
create index if not exists preorder_orders_location_idx on public.preorder_orders (location_id);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.app_state (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.preorder_orders enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.app_state enable row level security;
