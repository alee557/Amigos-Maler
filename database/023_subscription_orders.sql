create table if not exists subscription_orders (
  id text primary key,
  order_no text not null unique,
  customer_id text references customers(id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  property_address text not null,
  plan_id text not null,
  plan_name text not null,
  billing_interval text not null,
  amount_cents integer not null,
  currency text not null default 'CHF',
  status text not null default 'CONFIRMED',
  terms_accepted_at timestamptz not null,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id text primary key,
  order_id text not null unique references subscription_orders(id) on delete cascade,
  customer_id text references customers(id) on delete set null,
  plan_id text not null,
  plan_name text not null,
  billing_interval text not null,
  amount_cents integer not null,
  currency text not null default 'CHF',
  status text not null default 'PENDING_ACTIVATION',
  starts_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscription_orders_customer_id_idx on subscription_orders(customer_id);
create index if not exists subscription_orders_email_idx on subscription_orders(email);
create index if not exists subscription_orders_status_idx on subscription_orders(status);
create index if not exists subscription_orders_created_at_idx on subscription_orders(created_at);
create index if not exists subscriptions_customer_id_idx on subscriptions(customer_id);
create index if not exists subscriptions_status_idx on subscriptions(status);
