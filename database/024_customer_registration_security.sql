alter table customers
  add column if not exists email_verified_at timestamptz;

update customers
set email_verified_at = coalesce(email_verified_at, created_at)
where email_verified_at is null;

create table if not exists customer_registration_codes (
  email text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  last_sent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists request_rate_limits (
  scope text not null,
  key_hash text not null,
  bucket_start timestamptz not null,
  request_count integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (scope, key_hash, bucket_start)
);

create index if not exists request_rate_limits_updated_at_idx
  on request_rate_limits(updated_at);
