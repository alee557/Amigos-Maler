import { verifyAdminSession, ADMIN_SESSION_COOKIE } from "@/lib/session";
import { sql } from "@/lib/db";
import { getSubscriptionPlan } from "@/lib/subscriptionCatalog";

function calendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

export async function POST(request, { params }) {
  const admin = await verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  if (!admin?.email) return Response.json({ error: "Unauthorized." }, { status: 401 });

  const data = await request.json().catch(() => null);
  if (!data) return Response.json({ error: "Enter the verified contract balances." }, { status: 400 });
  const { periodStart, periodEnd, reservedMinutes, usedMinutes, unusedPaidCreditCents } = data;
  const reportReference = typeof data.reportReference === "string" ? data.reportReference.trim() : "";
  const start = calendarDate(periodStart);
  const end = calendarDate(periodEnd);
  const amounts = [reservedMinutes, usedMinutes, unusedPaidCreditCents];
  if (!start || !end || end < start || end - start > 366 * 86400000 || !reportReference || reportReference.length > 180
    || amounts.some((value) => !Number.isSafeInteger(value) || value < 0 || value > 100000000)) {
    return Response.json({ error: "Check the contract dates, non-negative balances and report reference." }, { status: 400 });
  }

  const { id } = await params;
  const [subscription] = await sql`select plan_id as "planId" from subscriptions where id = ${id}`;
  const allowance = getSubscriptionPlan(subscription?.planId)?.annualTradeMinutes;
  if (!allowance) return Response.json({ error: "Subscription plan not found." }, { status: 404 });
  if (reservedMinutes + usedMinutes > allowance) {
    return Response.json({ error: "Reserved plus used time exceeds the annual allowance." }, { status: 400 });
  }

  await sql`
    insert into subscription_balance_records
      (subscription_id, period_start, period_end, allowance_minutes, reserved_minutes,
       used_minutes, unused_paid_credit_cents, report_reference, recorded_by)
    values (${id}, ${periodStart}, ${periodEnd}, ${allowance}, ${reservedMinutes},
      ${usedMinutes}, ${unusedPaidCreditCents}, ${reportReference}, ${admin.email})
  `;
  return Response.json({ ok: true }, { status: 201 });
}
