import { verifyAdminSession, ADMIN_SESSION_COOKIE } from "@/lib/session";
import { sql } from "@/lib/db";

const statuses = new Set(["PENDING_ACTIVATION", "ACTIVE", "EXPIRED", "CANCELLED"]);

function validContractDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function PATCH(request, { params }) {
  const admin = await verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  if (!admin?.email) return Response.json({ error: "Unauthorized." }, { status: 401 });

  const { status, startsOn, endsOn } = await request.json().catch(() => ({})) ?? {};
  if (!statuses.has(status)
      || (startsOn !== null && !validContractDate(startsOn))
      || (endsOn !== null && !validContractDate(endsOn))
      || (status === "ACTIVE" && !startsOn)
      || (startsOn && endsOn && endsOn < startsOn)) {
    return Response.json({ error: "Check the subscription status and contract dates." }, { status: 400 });
  }

  const { id } = await params;
  const [subscription] = await sql`
    update subscriptions set status = ${status}, starts_on = ${startsOn}, ends_on = ${endsOn}, updated_at = now()
    where id = ${id} returning id
  `;
  return subscription
    ? Response.json({ ok: true })
    : Response.json({ error: "Subscription not found." }, { status: 404 });
}
