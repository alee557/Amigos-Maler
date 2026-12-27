import { sql } from "@/lib/db";
import { validWorkDate } from "@/lib/workDates";
import { configuredExpressTimes, conflictsWithExpressBooking, occupiedExpressTimes, validExpressSlot } from "@/lib/expressBookingSlots";

export async function GET(request) {
  const day = request.nextUrl.searchParams.get("day");
  if (!validWorkDate(day)) return Response.json({ error: "Select a valid booking date." }, { status: 400 });
  const headers = { "Cache-Control": "no-store" };

  try {
    const [capacity] = await sql`select availability from execution_capacity where work_day = ${day}::date`;
    if (capacity?.availability !== "available") return Response.json({ times: [] }, { headers });

    const [times, occupied] = await Promise.all([configuredExpressTimes(sql, day), occupiedExpressTimes(sql, day)]);
    return Response.json({
      times: times.filter(time => validExpressSlot(day, time) && !conflictsWithExpressBooking(time, occupied))
    }, { headers });
  } catch {
    return Response.json({ error: "The booking calendar is temporarily unavailable." }, { status: 503, headers });
  }
}
