alter table express_booking_slots
  drop constraint if exists express_booking_slots_start_time_check;

create table if not exists express_start_times (
  work_day date not null references execution_capacity(work_day) on delete cascade,
  start_time time not null,
  primary key (work_day, start_time)
);
