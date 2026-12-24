import { sql } from "@/lib/db";
import { validWorkDate } from "@/lib/workDates";
import { conflictsWithLegacyExpress, expressStartTimes, legacyExpressTimes, validExpressSlot } from "@/lib/expressBookingSlots";

export async function GET(request) {
  const day = new URL(request.url).searchParams.get("day");
  if (!validWorkDate(day)) return Response.json({ error: "Select a valid booking date." }, { status: 400 });

  try {
    const [capacity] = await sql`select availability from execution_capacity where work_day = ${day}::date`;
    if (capacity?.availability !== "available") return Response.json({ times: [] });

    const [slots, legacySlots] = await Promise.all([sql`
      select to_char(work_day + start_time, 'HH24:MI') as time
      from express_booking_slots where work_day = ${day}::date
        and (held_until is null or held_until > now())
    `, legacyExpressTimes(sql, day)]);
    const occupied = new Set(slots.map((slot) => slot.time));
    return Response.json({
      times: expressStartTimes.filter((time) => !occupied.has(time) && validExpressSlot(day, time) && !conflictsWithLegacyExpress(time, legacySlots))
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "The booking calendar is temporarily unavailable." }, { status: 503 });
  }
}
