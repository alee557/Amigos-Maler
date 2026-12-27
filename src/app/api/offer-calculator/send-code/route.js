import { NextResponse } from "next/server";
import { canSendVerificationCode, sendVerificationEmail } from "@/lib/offerCalculator/email";
import { attachVerificationCode, createVerificationCode } from "@/lib/offerCalculator/store";
import { validateEmailPayload } from "@/lib/offerCalculator/validation";
import { enforceRateLimit, rateLimitResponse, requestClientKey } from "@/lib/rateLimit";

export async function POST(request) {
  const payload = await request.json().catch(() => ({}));
  const sessionId = String(payload.sessionId || "");
  const validation = validateEmailPayload(payload);

  if (!sessionId) {
    return NextResponse.json({ error: "Calculation session is required." }, { status: 400 });
  }

  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  if (!canSendVerificationCode()) {
    return NextResponse.json({ error: "Verification email is temporarily unavailable." }, { status: 503 });
  }

  const limit = await enforceRateLimit({ scope: "calculator-code", key: requestClientKey(request, validation.values.email), limit: 10, windowSeconds: 60 * 60 });
  if (!limit.allowed) return rateLimitResponse(NextResponse, limit);

  const code = createVerificationCode();
  const session = await attachVerificationCode({
    sessionId,
    email: validation.values.email,
    code,
    customerInfo: {
      firstName: validation.values.firstName,
      lastName: validation.values.lastName,
      phone: validation.values.phone,
      email: validation.values.email,
      address: typeof payload.address === "string" ? payload.address.trim().slice(0, 200) : "",
      company: typeof payload.company === "string" ? payload.company.trim().slice(0, 160) : "",
      preferredDate: typeof payload.preferredDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(payload.preferredDate) ? payload.preferredDate : null,
      ...(payload.consent === true ? { privacyAcceptedAt: new Date().toISOString() } : {})
    }
  });

  if (!session) {
    return NextResponse.json({ error: "Calculation session not found." }, { status: 404 });
  }
  if (session.error) return NextResponse.json({ error: session.error }, { status: 400 });

  if (session.rateLimited) {
    return NextResponse.json({ error: session.message }, { status: 429 });
  }

  try {
    const delivery = await sendVerificationEmail({ email: validation.values.email, code });
    if (!delivery.delivered && !delivery.developmentCode) {
      return NextResponse.json({ error: "Verification email is temporarily unavailable." }, { status: 503 });
    }
    return NextResponse.json({ ok: true, ...delivery });
  } catch (error) {
    console.error("Calculator verification email failed:", error);
    return NextResponse.json({ error: "Unable to send the verification email right now." }, { status: 502 });
  }
}
