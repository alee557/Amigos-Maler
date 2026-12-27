import { validConsultationPreference } from "./workDates.js";

export function validExpressStartTime(time) {
  return typeof time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function validExpressSlot(day, time) {
  return validExpressStartTime(time) && validConsultationPreference(day, time);
}

export function expressSlotUnavailable() {
  return Object.assign(new Error("This Express Service time is no longer available."), { code: "EXPRESS_SLOT_UNAVAILABLE" });
}

export async function configuredExpressTimes(database, day) {
  const rows = await database`
    select to_char(work_day + start_time, 'HH24:MI') as time
    from express_start_times where work_day = ${day}::date order by start_time
  `;
  return rows.map(({ time }) => time);
}

export async function occupiedExpressTimes(database, day, exceptAppointmentId = "") {
  return database`
    select extract(epoch from ((work_day + start_time) - ${day}::date)) / 60 as minute
    from express_booking_slots
    where work_day between ${day}::date - 1 and ${day}::date + 1
      and appointment_id <> ${exceptAppointmentId}
      and (held_until is null or held_until > now())
    union all
    select extract(epoch from ((scheduled_at at time zone 'Europe/Zurich') - ${day}::date)) / 60 as minute
    from appointments a join consultations c on c.id = a.consultation_id
    where a.status = 'CONFIRMED' and c.metadata ->> 'bookingPackage' = 'express-service'
      and (scheduled_at at time zone 'Europe/Zurich')::date between ${day}::date - 1 and ${day}::date + 1
      and a.id <> ${exceptAppointmentId}
      and not exists (select 1 from express_booking_slots where appointment_id = a.id)
  `;
}

export function conflictsWithExpressBooking(time, occupied) {
  const [hours, minutes] = time.split(":").map(Number);
  return occupied.some(({ minute }) => Math.abs(hours * 60 + minutes - Number(minute)) < 300);
}

export async function reserveExpressSlot(transaction, { day, time, appointmentId, confirm = false }) {
  if (!validExpressSlot(day, time)) throw expressSlotUnavailable();

  // A late appointment can overlap the following workday.
  await transaction`select pg_advisory_xact_lock(hashtext('amigos_express_calendar'))`;
  const [capacity] = await transaction`
    select availability from execution_capacity where work_day = ${day}::date for update
  `;
  const [ownSlot] = confirm ? await transaction`
    select appointment_id from express_booking_slots
    where work_day = ${day}::date and start_time = ${time}::time and appointment_id = ${appointmentId}
  ` : [];

  if (!ownSlot && (capacity?.availability !== "available"
    || !(await configuredExpressTimes(transaction, day)).includes(time))) throw expressSlotUnavailable();

  if (conflictsWithExpressBooking(time, await occupiedExpressTimes(transaction, day, appointmentId))) {
    throw expressSlotUnavailable();
  }

  const [slot] = await transaction`
    insert into express_booking_slots (work_day, start_time, appointment_id, held_until)
    values (${day}::date, ${time}::time, ${appointmentId},
      case when ${confirm} then null else now() + interval '30 minutes' end)
    on conflict (work_day, start_time) do update
      set appointment_id = excluded.appointment_id, held_until = excluded.held_until
    where express_booking_slots.appointment_id = excluded.appointment_id
      or express_booking_slots.held_until <= now()
    returning appointment_id
  `;
  if (!slot) throw expressSlotUnavailable();
  await transaction`
    delete from express_booking_slots where appointment_id = ${appointmentId}
      and (work_day, start_time) <> (${day}::date, ${time}::time)
  `;
}
