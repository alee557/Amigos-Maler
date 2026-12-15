import { NextResponse } from "next/server";
import { createCustomerAccount } from "@/lib/customerStore";
import { createCustomerSession, hasSessionSecret, SESSION_COOKIE, SESSION_DURATION_SECONDS } from "@/lib/session";
import { validateRegistrationInput } from "@/lib/validation";
import { enforceRateLimit, rateLimitResponse, requestClientKey } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(request) {
  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Form data is required." }, { status: 400 });
  const name = String(formData.get("name") || "");
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const verificationCode = String(formData.get("verificationCode") || "").trim();
  const validation = validateRegistrationInput({ name, email, password });

  if (!hasSessionSecret()) {
    return NextResponse.json({ error: "Customer portal session secret is not configured." }, { status: 503 });
  }

  if (!validation.valid) {
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors: validation.errors }, { status: 400 });
  }
  if (!/^\d{6}$/.test(verificationCode)) {
    return NextResponse.json({ error: "Enter the 6-digit verification code.", errors: { verificationCode: "Enter the 6-digit code." } }, { status: 400 });
  }

  const limit = await enforceRateLimit({
    scope: "customer-register",
    key: requestClientKey(request, validation.values.email),
    limit: 10,
    windowSeconds: 15 * 60
  });
  if (!limit.allowed) return rateLimitResponse(NextResponse, limit);

  let result;

  try {
    result = await createCustomerAccount({ ...validation.values, verificationCode });
  } catch (error) {
    console.error("Customer registration failed:", error);
    return NextResponse.json({ error: "Unable to create account right now." }, { status: 500 });
  }

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  const response = NextResponse.json({ ok: true, next: "/customer/dashboard" });
  const sessionToken = await createCustomerSession(result.customer.email);

  response.cookies.set({
    name: SESSION_COOKIE,
    value: sessionToken,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS
  });

  return response;
}
