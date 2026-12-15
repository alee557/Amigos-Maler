import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

async function loadEnv(file) {
  try {
    const source = await fs.readFile(path.join(process.cwd(), file), "utf8");
    for (const line of source.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

await loadEnv(".env.local");
const base = process.env.TEST_BASE_URL || "http://localhost:3001";
const marker = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const email = `launch-test-${marker}@example.com`;
const password = "LaunchTest2026";
const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false });

async function jsonRequest(route, options = {}) {
  const response = await fetch(`${base}${route}`, options);
  const body = await response.json().catch(() => ({}));
  return { response, body };
}

let orderNo;
let calculatorSessionId;

try {
  const protectedAdmin = await fetch(`${base}/admin/dashboard`, { redirect: "manual" });
  assert.ok([302, 303, 307, 308].includes(protectedAdmin.status), "Admin dashboard must redirect anonymous visitors.");

  const invalidAdmin = new FormData();
  invalidAdmin.set("email", email);
  invalidAdmin.set("password", "wrong-password");
  const invalidAdminLogin = await fetch(`${base}/api/admin/login`, { method: "POST", body: invalidAdmin });
  assert.equal(invalidAdminLogin.status, 401, "Configured admin login must reject invalid credentials without a server error.");

  const orderForm = new FormData();
  Object.entries({ planId: "home-plus", billingInterval: "monthly", name: "Launch Test", email, phone: "+41 79 000 00 00", propertyAddress: "Teststrasse 1, 8000 Zurich", notes: "Automated launch test", locale: "en", terms: "accepted" })
    .forEach(([key, value]) => orderForm.set(key, value));
  const orderResult = await jsonRequest("/api/subscription-orders", { method: "POST", body: orderForm });
  assert.equal(orderResult.response.status, 200, JSON.stringify(orderResult.body));
  orderNo = orderResult.body.order.orderNo;

  const codeResult = await jsonRequest("/api/customer/register/send-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });
  assert.equal(codeResult.response.status, 200, JSON.stringify(codeResult.body));
  assert.match(codeResult.body.developmentCode || "", /^\d{6}$/, "Development registration code was not returned.");

  const registerForm = new FormData();
  Object.entries({ name: "Launch Test", email, password, verificationCode: codeResult.body.developmentCode })
    .forEach(([key, value]) => registerForm.set(key, value));
  const registration = await fetch(`${base}/api/customer/register`, { method: "POST", body: registerForm });
  assert.equal(registration.status, 200, await registration.text());
  const customerCookie = registration.headers.get("set-cookie")?.split(";")[0];
  assert.ok(customerCookie, "Customer session cookie was not created.");

  const customerOrders = await fetch(`${base}/customer/orders`, { headers: { cookie: customerCookie } });
  assert.equal(customerOrders.status, 200);
  assert.match(await customerOrders.text(), new RegExp(orderNo), "Verified account did not link the earlier order.");

  const loginForm = new FormData();
  loginForm.set("email", email);
  loginForm.set("password", password);
  const login = await fetch(`${base}/api/customer/login`, { method: "POST", body: loginForm });
  assert.equal(login.status, 200, await login.text());
  assert.ok(login.headers.get("set-cookie")?.includes("amigos_customer_session="), "Customer login did not create a session.");

  const consultationForm = new FormData();
  Object.entries({ name: "Launch Test", email, phone: "+41 79 000 00 00", projectType: "Painting", message: "Automated launch readiness enquiry.", source: "/contact", locale: "en" })
    .forEach(([key, value]) => consultationForm.set(key, value));
  const consultation = await jsonRequest("/api/consultations", { method: "POST", body: consultationForm });
  assert.equal(consultation.response.status, 200, JSON.stringify(consultation.body));

  const tomorrow = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const bookingForm = new FormData();
  Object.entries({ name: "Launch Test", email, phone: "+41 79 000 00 00", bookingPackage: "express-refresh", consultationDay: tomorrow, consultationTime: "10:00", propertyLocation: "Teststrasse 1, 8000 Zurich", message: "Automated online booking request.", source: "/online-booking", locale: "en" })
    .forEach(([key, value]) => bookingForm.set(key, value));
  const booking = await jsonRequest("/api/consultations", { method: "POST", body: bookingForm });
  assert.equal(booking.response.status, 200, `Online booking failed: ${JSON.stringify(booking.body)}`);

  const damageForm = new FormData();
  Object.entries({ name: "Launch Test", email, phone: "+41 79 000 00 00", projectType: "Damage report", message: "Automated damage report submission.", damage: "Water damage", urgency: "Inspection requested", address: "Teststrasse 1, 8000 Zurich", inspection: "Please review my report first", source: "/schadensservice", locale: "en" })
    .forEach(([key, value]) => damageForm.set(key, value));
  const damage = await jsonRequest("/api/consultations", { method: "POST", body: damageForm });
  assert.equal(damage.response.status, 200, `Damage report failed: ${JSON.stringify(damage.body)}`);

  const partnerForm = new FormData();
  Object.entries({ name: "Launch Test", email, phone: "+41 79 000 00 00", projectType: "Partner application", message: "Automated partner application submission.", company: "Launch Test GmbH", trade: "Painting", region: "Zurich", address: "Teststrasse 1, 8000 Zurich", consent: "on", source: "/partners", locale: "en" })
    .forEach(([key, value]) => partnerForm.set(key, value));
  const partner = await jsonRequest("/api/consultations", { method: "POST", body: partnerForm });
  assert.equal(partner.response.status, 200, `Partner application failed: ${JSON.stringify(partner.body)}`);

  const listingForm = new FormData();
  Object.entries({ name: "Launch Test", email, phone: "+41 79 000 00 00", projectType: "Property listing", message: "Automated property listing submission.", propertyType: "Apartment", purpose: "Rent", region: "Zurich", source: "/partners", locale: "en" })
    .forEach(([key, value]) => listingForm.set(key, value));
  const listing = await jsonRequest("/api/consultations", { method: "POST", body: listingForm });
  assert.equal(listing.response.status, 200, `Property listing failed: ${JSON.stringify(listing.body)}`);

  const visualizerForm = new FormData();
  Object.entries({ name: "Launch Test", email, phone: "+41 79 000 00 00", projectType: "Visualizer enquiry", message: "Automated visualizer enquiry submission.", source: "/dienstleistungen/farbe-und-tapete", locale: "en" })
    .forEach(([key, value]) => visualizerForm.set(key, value));
  const visualizer = await jsonRequest("/api/consultations", { method: "POST", body: visualizerForm });
  assert.equal(visualizer.response.status, 200, `Visualizer enquiry failed: ${JSON.stringify(visualizer.body)}`);

  const calculation = await jsonRequest("/api/offer-calculator/quick-calculate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ propertyType: "2_5_apartment", livingArea: "51_70", workScope: "walls_ceilings", condition: "good", postalCode: "8000", locationCity: "Zurich" })
  });
  assert.equal(calculation.response.status, 200, JSON.stringify(calculation.body));
  calculatorSessionId = calculation.body.sessionId;

  const calculatorCode = await jsonRequest("/api/offer-calculator/send-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: calculatorSessionId, email, firstName: "Launch", lastName: "Test", phone: "+41 79 000 00 00" })
  });
  assert.equal(calculatorCode.response.status, 200, JSON.stringify(calculatorCode.body));
  assert.match(calculatorCode.body.developmentCode || "", /^\d{4}$/);

  const verified = await jsonRequest("/api/offer-calculator/verify-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: calculatorSessionId, code: calculatorCode.body.developmentCode })
  });
  assert.equal(verified.response.status, 200, JSON.stringify(verified.body));

  const submitted = await jsonRequest("/api/offer-calculator/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: calculatorSessionId,
      customerInfo: { firstName: "Launch", lastName: "Test", email, phone: "+41 79 000 00 00", address: "Teststrasse 1", postalCode: "8000", city: "Zurich", requestedAction: "OFFER" }
    })
  });
  assert.equal(submitted.response.status, 200, JSON.stringify(submitted.body));

  const [calculatorState] = await sql`
    select consultation_id as "consultationId", project_id as "projectId"
    from offer_calculator_sessions where id = ${calculatorSessionId}
  `;
  assert.equal(calculatorState.consultationId, submitted.body.consultationId, "Calculator created a second consultation instead of reusing the verified lead.");
  const [leadCount] = await sql`
    select count(*)::int as count from consultations
    where metadata->>'calculatorSessionId' = ${calculatorSessionId}
  `;
  assert.equal(leadCount.count, 1, "Calculator created duplicate CRM consultations.");
  const [noteCount] = await sql`select count(*)::int as count from crm_notes where project_id = ${submitted.body.projectId}`;
  assert.ok(noteCount.count >= 2, "Calculator verification and submission CRM notes were not saved.");

  console.log("Live flow checks passed: route protection, auth, verified account linking, contact, online booking, damage, partner, listing, visualizer, subscription, calculator verification, and single CRM lead.");
} finally {
  try {
    const consultations = await sql`select id from consultations where email = ${email}`;
    const consultationIds = consultations.map((row) => row.id);
    const projects = consultationIds.length ? await sql`select id, property_id as "propertyId" from projects where consultation_id in ${sql(consultationIds)}` : [];
    const projectIds = projects.map((row) => row.id);
    const propertyIds = projects.map((row) => row.propertyId).filter(Boolean);
    if (projectIds.length) {
      await sql`delete from crm_notes where project_id in ${sql(projectIds)}`;
      await sql`delete from crm_tasks where project_id in ${sql(projectIds)}`;
    }
    if (consultationIds.length) {
      await sql`delete from appointments where consultation_id in ${sql(consultationIds)}`;
      await sql`delete from property_listing_attachments where consultation_id in ${sql(consultationIds)}`;
      await sql`delete from projects where consultation_id in ${sql(consultationIds)}`;
      await sql`delete from consultations where id in ${sql(consultationIds)}`;
    }
    if (propertyIds.length) await sql`delete from properties where id in ${sql(propertyIds)}`;
    if (calculatorSessionId) await sql`delete from offer_calculator_sessions where id = ${calculatorSessionId}`;
    await sql`delete from subscriptions where order_id in (select id from subscription_orders where email = ${email})`;
    await sql`delete from subscription_orders where email = ${email}`;
    await sql`delete from customer_registration_codes where email = ${email}`;
    await sql`delete from customers where email = ${email}`;
  } finally {
    await sql.end();
  }
}
