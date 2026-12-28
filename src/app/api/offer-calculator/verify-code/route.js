import { NextResponse } from "next/server";
import { getVerifiedSession, verifySessionCode } from "@/lib/offerCalculator/store";
import { validateCodePayload } from "@/lib/offerCalculator/validation";

function formatChfRange(session) {
  const cents = session.maxCents || session.estimated_max_cents || session.minCents || session.estimated_min_cents || 0;
  const hasRappen = cents % 100 !== 0;
  const formatter = new Intl.NumberFormat("de-CH", { minimumFractionDigits: hasRappen ? 2 : 0 });
  const amount = cents / 100;
  const formatted = formatter.format(amount).replace(/’/g, "'");
  return `CHF ${formatted}${hasRappen ? "" : ".–"}`;
}

export async function POST(request) {
  const payload = await request.json().catch(() => ({}));
  const sessionId = String(payload.sessionId || "");
  const validation = validateCodePayload(payload);

  if (!sessionId) {
    return NextResponse.json({ error: "Calculation session is required." }, { status: 400 });
  }

  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  const result = await verifySessionCode({ sessionId, code: validation.values.code });

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const response = quoteResult(result.session);
  if (result.session.measuredQuote) {
    response.cookies.set("amigos_verified_quick_quote", sessionId, {
      httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production",
      path: "/api/offer-calculator/verify-code", maxAge: 7 * 24 * 60 * 60
    });
  }
  return response;
}

export async function GET(request) {
  const id = request.nextUrl.searchParams.get("sessionId");
  if (!id || request.cookies.get("amigos_verified_quick_quote")?.value !== id) {
    return NextResponse.json({ error: "Verify this quote first." }, { status: 401 });
  }
  const session = await getVerifiedSession(id);
  if (!session?.measuredQuote) return NextResponse.json({ error: "Quote unavailable." }, { status: 404 });
  return quoteResult(session);
}

function quoteResult(session) {
  const quote = session.measuredQuote;
  return NextResponse.json({
    ok: true,
    priceRange: quote && quote.status !== "ESTIMATE" ? null : formatChfRange(session),
    breakdown: quote ? {
      status: quote.status,
      agreedKm: quote.agreedKm,
      beforeTravel: quote.beforeTravel,
      lines: quote.lines,
      reasons: quote.reasons,
      netCents: quote.netCents,
      vatCents: quote.vatCents,
      vatRate: quote.vatRate,
      grossCents: quote.grossCents
    } : null,
    currency: session.currency
  }, { headers: { "Cache-Control": "private, no-store" } });
}
