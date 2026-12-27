alter table offer_calculator_sessions add column if not exists quick_quote_snapshot jsonb;

alter table admins add column if not exists can_manage_pricing boolean;
update admins set can_manage_pricing = true where can_manage_pricing is null;
alter table admins alter column can_manage_pricing set default false;
alter table admins alter column can_manage_pricing set not null;

create table if not exists pricing_change_history (
  id bigint generated always as identity primary key,
  administrator text not null,
  action text not null check (action in ('update', 'reset_defaults')),
  changes jsonb not null,
  changed_at timestamptz not null default now()
);
