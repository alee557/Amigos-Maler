import { sql } from "@/lib/db";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/session";
import { validWorkDate } from "@/lib/workDates";
import { configuredExpressTimes, validExpressStartTime } from "@/lib/expressBookingSlots";

function adminSession(request) {
  return verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function GET(request) {
  if (!await adminSession(request)) return new Response(null, { status: 401 });
  const day = request.nextUrl.searchParams.get("day");
  if (!validWorkDate(day)) return new Response(null, { status: 400 });
  const [capacity] = await sql`select availability from execution_capacity where work_day = ${day}::date`;
  return Response.json({
    availability: capacity?.availability ?? "unavailable",
    expressTimes: await configuredExpressTimes(sql, day)
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request) {
  if (!await adminSession(request)) return new Response(null, { status: 401 });
  const { day, availability, expressTimes } = await request.json().catch(() => null) ?? {};
  if (!validWorkDate(day) || !["available", "limited", "unavailable"].includes(availability)) {
    return Response.json({ error: "Choose a valid date and availability." }, { status: 400 });
  }
  if (expressTimes !== undefined && (!Array.isArray(expressTimes) || new Set(expressTimes).size !== expressTimes.length
    || !expressTimes.every(validExpressStartTime))) {
    return Response.json({ error: "Enter distinct start times in HH:MM format." }, { status: 400 });
  }
  await sql.begin(async tx => {
    await tx`insert into execution_capacity(work_day, availability) values (${day}::date, ${availability})
      on conflict(work_day) do update set availability = excluded.availability`;
    if (expressTimes === undefined) return;
    await tx`delete from express_start_times where work_day = ${day}::date`;
    if (expressTimes.length) {
      await tx`insert into express_start_times (work_day, start_time)
        select ${day}::date, time::time from unnest(${expressTimes}::text[]) as times(time)`;
    }
  });
  return Response.json({ ok: true });
}
