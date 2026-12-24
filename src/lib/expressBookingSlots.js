import { validConsultationPreference } from "./workDates.js";

export const expressStartTimes = ["08:00", "13:00"];

export function validExpressSlot(day, time) {
  return expressStartTimes.includes(time) && validConsultationPreference(day, time);
}

export function expressSlotUnavailable() {
  return Object.assign(new Error("This Express Service time is no longer available."), { code: "EXPRESS_SLOT_UNAVAILABLE" });
}

export async function legacyExpressTimes(database, day, exceptAppointmentId = "") {
  return database`
    select to_char(scheduled_at at time zone 'Europe/Zurich', 'HH24:MI') as time
    from appointments a join consultations c on c.id = a.consultation_id
    where a.status = 'CONFIRMED' and c.metadata ->> 'bookingPackage' = 'express-service'
      and (scheduled_at at time zone 'Europe/Zurich')::date = ${day}::date
      and a.id <> ${exceptAppointmentId}
      and not exists (select 1 from express_booking_slots where appointment_id = a.id)
  `;
}

export function conflictsWithLegacyExpress(start, legacySlots) {
  const toMinutes = (time) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };
  return legacySlots.some(({ time }) => Math.abs(toMinutes(time) - toMinutes(start)) < 300);
}

export async function reserveExpressSlot(transaction, { day, time, appointmentId, confirm = false }) {
  if (!validExpressSlot(day, time)) throw expressSlotUnavailable();

  const [capacity] = await transaction`
    select availability from execution_capacity where work_day = ${day}::date for update
  `;
  if (capacity?.availability !== "available") throw expressSlotUnavailable();

  const legacySlots = await legacyExpressTimes(transaction, day, appointmentId);
  if (conflictsWithLegacyExpress(time, legacySlots)) throw expressSlotUnavailable();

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
