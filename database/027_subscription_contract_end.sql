alter table subscriptions
  add column if not exists ends_on date,
  add constraint subscriptions_contract_dates_check
    check (ends_on is null or starts_on is null or ends_on >= starts_on);
