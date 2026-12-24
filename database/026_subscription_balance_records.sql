create table if not exists subscription_balance_records (
  id bigint generated always as identity primary key,
  subscription_id text not null references subscriptions(id) on delete cascade,
  period_start date not null,
  period_end date not null check (period_end >= period_start),
  allowance_minutes integer not null check (allowance_minutes > 0),
  reserved_minutes integer not null check (reserved_minutes >= 0),
  used_minutes integer not null check (used_minutes >= 0),
  unused_paid_credit_cents integer not null check (unused_paid_credit_cents >= 0),
  report_reference text not null check (length(trim(report_reference)) between 1 and 180),
  recorded_by text not null,
  recorded_at timestamptz not null default now(),
  check (reserved_minutes + used_minutes <= allowance_minutes)
);
create index if not exists subscription_balance_records_lookup
  on subscription_balance_records (subscription_id, id desc);
