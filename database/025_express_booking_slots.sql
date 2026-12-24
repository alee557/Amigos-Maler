create table if not exists express_booking_slots (
  work_day date not null references execution_capacity(work_day),
  start_time time not null check (start_time in (time '08:00', time '13:00')),
  appointment_id text not null references appointments(id) on delete cascade,
  held_until timestamptz,
  primary key (work_day, start_time)
);

create index if not exists express_booking_slots_appointment_idx on express_booking_slots (appointment_id);
