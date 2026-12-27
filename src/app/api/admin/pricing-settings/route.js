import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/session";
import { canManagePricing, getPricingHistory, loadPricingSettings, savePricingSettings, resetToAverageDefaults } from "@/lib/offerCalculator/pricingStore";

export const runtime = "nodejs";

async function adminSession(request) {
  return verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function GET(request) {
  if (!await adminSession(request)) return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  const [settings, history] = await Promise.all([loadPricingSettings(), getPricingHistory()]);
  return NextResponse.json({ ok: true, settings, history });
}

export async function PUT(request) {
  const admin = await adminSession(request);
  if (!admin) return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  if (!await canManagePricing(admin.email)) return NextResponse.json({ error: "Keine Berechtigung zur Preisbearbeitung." }, { status: 403 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Ungültige Preisänderung." }, { status: 400 });

  try {
    let settings;
    if (body.action === "reset_defaults") {
      if (body.confirmed !== true) return NextResponse.json({ error: "Bitte das Zurücksetzen bestätigen." }, { status: 400 });
      settings = await resetToAverageDefaults(admin.email);
    } else {
      if (!Array.isArray(body.updates) || !body.updates.length) return NextResponse.json({ error: "Keine Preisänderungen angegeben." }, { status: 400 });
      settings = await savePricingSettings(body.updates, admin.email);
    }
    return NextResponse.json({ ok: true, settings, history: await getPricingHistory() });
  } catch (error) {
    if (error instanceof TypeError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Failed to update pricing settings:", error);
    return NextResponse.json({ error: "Preise konnten nicht gespeichert werden." }, { status: 500 });
  }
}
