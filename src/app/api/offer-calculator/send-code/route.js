import { NextResponse } from "next/server";
import { sendVerificationEmail } from "@/lib/offerCalculator/email";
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

  const delivery = await sendVerificationEmail({ email: validation.values.email, code });
  const isDev = process.env.NODE_ENV !== "production";

  return NextResponse.json({
    ok: true,
    delivered: delivery.delivered,
    developmentCode: isDev ? delivery.developmentCode : undefined
  });
}
