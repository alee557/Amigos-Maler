import { NextResponse } from "next/server";
import { createCustomerRegistrationCode, createCustomerVerificationCode } from "@/lib/customerStore";
import { canSendVerificationCode, sendCustomerRegistrationEmail } from "@/lib/offerCalculator/email";
import { enforceRateLimit, rateLimitResponse, requestClientKey } from "@/lib/rateLimit";
import { hasSessionSecret } from "@/lib/session";
import { normalizeEmail } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request) {
  const payload = await request.json().catch(() => ({}));
  const email = normalizeEmail(payload.email);
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!hasSessionSecret()) {
    return NextResponse.json({ error: "Customer portal session secret is not configured." }, { status: 503 });
  }

  if (!canSendVerificationCode()) {
    return NextResponse.json({ error: "Verification email is temporarily unavailable." }, { status: 503 });
  }

  const limit = await enforceRateLimit({
    scope: "customer-register-code",
    key: requestClientKey(request, email),
    limit: 5,
    windowSeconds: 15 * 60
  });
  if (!limit.allowed) return rateLimitResponse(NextResponse, limit);

  const code = createCustomerVerificationCode();
  const stored = await createCustomerRegistrationCode(email, code);
  if (stored.error) {
    return NextResponse.json({ error: stored.error }, { status: stored.rateLimited ? 429 : 409 });
  }

  try {
    const delivery = await sendCustomerRegistrationEmail({ email, code });
    if (!delivery.delivered && !delivery.developmentCode) {
      return NextResponse.json({ error: "Account verification email is not configured." }, { status: 503 });
    }
    return NextResponse.json({
      ok: true,
      message: delivery.delivered ? "We sent a verification code to your email." : "Local test code generated.",
      developmentCode: delivery.developmentCode
    });
  } catch (error) {
    console.error("Customer verification e-mail failed:", error);
    return NextResponse.json({ error: "Unable to send the verification email right now." }, { status: 502 });
  }
}
