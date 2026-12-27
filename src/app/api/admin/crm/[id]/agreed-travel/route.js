import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/session";
import { applyAgreedTravel, validAgreedKilometres } from "@/lib/offerCalculator/measuredQuote";
import { canManagePricing } from "@/lib/offerCalculator/pricingStore";

export async function PATCH(request, { params }) {
  const admin = await verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  if (!admin) return Response.json({ error: "Nicht angemeldet." }, { status: 401 });
  if (!await canManagePricing(admin.email)) return Response.json({ error: "Keine Berechtigung zur Preisbearbeitung." }, { status: 403 });
  const body = await request.json().catch(() => null);
  const kilometres = body?.kilometres;
  if (!validAgreedKilometres(kilometres)) return Response.json({ error: "Gültige vereinbarte Kilometer eingeben." }, { status: 400 });

  const { id } = await params;
  const updated = await sql.begin(async tx => {
    const [session] = await tx`
      select id, consultation_id, quick_quote_snapshot as quote
      from offer_calculator_sessions
      where project_id = ${id} and source = 'QUICK_QUOTE' and quick_quote_snapshot is not null
      for update
    `;
    if (!session) return false;
    if (session.quote.agreedKm === kilometres) return true;

    const quote = {
      ...applyAgreedTravel(session.quote, kilometres),
      travelAgreedBy: admin.email,
      travelAgreedAt: new Date().toISOString()
    };
    const cents = quote.grossCents ?? 0;
    const estimate = quote.grossCents === null ? null : { minCents: cents, maxCents: cents, currency: "CHF" };
    const patch = { measuredQuote: quote, estimate };

    await tx`update offer_calculator_sessions set quick_quote_snapshot = ${tx.json(quote)},
      estimated_min_cents = ${cents}, estimated_max_cents = ${cents}, updated_at = now()
      where id = ${session.id}`;
    await tx`update projects set metadata = metadata || ${tx.json(patch)}, estimated_value_cents = ${cents},
      estimated_min_cents = ${cents}, estimated_max_cents = ${cents}, updated_at = now()
      where id = ${id}`;
    await tx`update consultations set metadata = metadata || ${tx.json(patch)}, updated_at = now()
      where id = ${session.consultation_id}`;
    const previous = session.quote.agreedKm;
    const note = previous == null ? `Vereinbarte Anfahrt: ${kilometres} km` : `Vereinbarte Anfahrt: ${previous} → ${kilometres} km`;
    await tx`insert into crm_notes (id, project_id, author_type, body)
      values (${randomUUID()}, ${id}, 'SYSTEM', ${note + " · " + admin.email})`;
    return true;
  });

  return updated ? Response.json({ ok: true }) : Response.json({ error: "Quick-Angebot nicht gefunden." }, { status: 404 });
}
