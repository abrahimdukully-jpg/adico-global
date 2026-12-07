-- ADICo customer checkout and Revolut payment foundation
create table if not exists public.country_product_prices (
  product_id uuid not null references public.products(id) on delete cascade,
  country_code text not null check (country_code in ('LR','NO')),
  currency_code text not null check (currency_code in ('USD','LRD','NOK')),
  retail_price numeric(12,2) not null check (retail_price > 0),
  is_active boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (product_id,country_code)
);
create table if not exists public.customer_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_profile_id uuid not null references public.profiles(id) on delete restrict,
  retailer_user_id uuid references public.profiles(id) on delete set null,
  country_code text not null check (country_code in ('LR','NO')),
  currency_code text not null check (currency_code in ('USD','LRD','NOK')),
  status text not null default 'awaiting_payment' check (status in ('awaiting_payment','paid','processing','fulfilled','cancelled','refunded','payment_failed')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  subtotal numeric(12,2) not null check (subtotal > 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  total numeric(12,2) not null check (total > 0),
  customer_name text not null,
  customer_email text not null,
  delivery_address text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.customer_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.customer_orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price > 0),
  line_total numeric(12,2) not null check (line_total > 0),
  unique(order_id,product_id)
);
create table if not exists public.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.customer_orders(id) on delete restrict,
  provider text not null check (provider in ('revolut')),
  provider_order_id text unique,
  checkout_url text,
  amount_minor bigint not null check (amount_minor > 0),
  currency_code text not null check (currency_code in ('USD','LRD','NOK')),
  status text not null default 'created' check (status in ('created','pending','completed','failed','cancelled')),
  provider_state text,
  webhook_event text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists customer_orders_customer_created_idx on public.customer_orders(customer_profile_id,created_at desc);
create index if not exists customer_orders_status_idx on public.customer_orders(payment_status,status);
create index if not exists payment_attempts_order_idx on public.payment_attempts(order_id,created_at desc);
alter table public.country_product_prices enable row level security;
alter table public.customer_orders enable row level security;
alter table public.customer_order_items enable row level security;
alter table public.payment_attempts enable row level security;
drop policy if exists country_prices_authorized_read on public.country_product_prices;
create policy country_prices_authorized_read on public.country_product_prices for select to authenticated
using (public.current_role() = 'admin' or country_code = (select country_code from public.profiles where id = (select auth.uid())));
drop policy if exists customer_orders_owner_read on public.customer_orders;
create policy customer_orders_owner_read on public.customer_orders for select to authenticated
using (customer_profile_id = (select auth.uid()) or public.current_role() = 'admin');
drop policy if exists customer_order_items_owner_read on public.customer_order_items;
create policy customer_order_items_owner_read on public.customer_order_items for select to authenticated
using (exists (select 1 from public.customer_orders o where o.id = order_id and (o.customer_profile_id = (select auth.uid()) or public.current_role() = 'admin')));
drop policy if exists payment_attempts_owner_read on public.payment_attempts;
create policy payment_attempts_owner_read on public.payment_attempts for select to authenticated
using (exists (select 1 from public.customer_orders o where o.id = order_id and (o.customer_profile_id = (select auth.uid()) or public.current_role() = 'admin')));
revoke all on public.country_product_prices, public.customer_orders, public.customer_order_items, public.payment_attempts from anon, authenticated;
grant select on public.country_product_prices, public.customer_orders, public.customer_order_items, public.payment_attempts to authenticated;
grant all on public.country_product_prices, public.customer_orders, public.customer_order_items, public.payment_attempts to service_role;
