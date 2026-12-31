import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";
import { randomBytes, randomUUID, pbkdf2Sync } from "node:crypto";
import { swissToday } from "../src/lib/workDates.js";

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
assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname), "Run this write-and-clean-up test only against a local app.");
assert.ok(["localhost", "127.0.0.1"].includes(new URL(process.env.DATABASE_URL).hostname), "Use a local database for the live-flow test.");
assert.ok(!process.env.RESEND_API_KEY && !process.env.WHATSAPP_ACCESS_TOKEN, "Disable real email and WhatsApp delivery for this test.");
const photo = new Blob([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/5XcAAAAASUVORK5CYII=", "base64")], { type: "image/png" });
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
let testCapacityDay;
let testAdminId;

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

  const [testDay] = await sql`
    with free_day as (
      select candidate::date as day from generate_series(current_date + 10, current_date + 60, interval '1 day') candidate
      where not exists (select 1 from execution_capacity where work_day = candidate::date)
      order by candidate limit 1
    )
    insert into execution_capacity (work_day, availability)
    select day, 'available' from free_day on conflict do nothing
    returning to_char(work_day, 'YYYY-MM-DD') as day
  `;
  assert.ok(testDay, "Could not reserve a test calendar day.");
  testCapacityDay = testDay.day;
  await sql`
    insert into express_start_times (work_day, start_time)
    values (${testCapacityDay}::date, '09:15'), (${testCapacityDay}::date, '14:15')
  `;
  const bookingForm = new FormData();
  Object.entries({ name: "Launch Test", email, phone: "+41 79 000 00 00", bookingPackage: "express-service", consultationDay: testCapacityDay, consultationTime: "09:15", propertyLocation: "Teststrasse 1, 8000 Zurich", bookingNotes: "Test surface repair.", privacyConsent: "yes", message: "Automated online booking request.", source: "/online-booking", locale: "en" })
    .forEach(([key, value]) => bookingForm.set(key, value));
  bookingForm.set("upload", photo, "test.png");
  const book = () => jsonRequest("/api/consultations", { method: "POST", body: bookingForm, headers: { cookie: customerCookie } });
  const concurrentBookings = await Promise.all([book(), book()]);
  assert.deepEqual(concurrentBookings.map(({ response }) => response.status).sort(), [200, 409],
    JSON.stringify(concurrentBookings.map(({ body }) => body)));
  const calendar = await jsonRequest(`/api/capacity/express?day=${testCapacityDay}`);
  assert.deepEqual(calendar.body.times, ["14:15"]);
  const [bookingLead] = await sql`
    select count(*)::integer as count from consultations c join projects p on p.consultation_id = c.id
    join property_listing_attachments a on a.consultation_id = c.id
    where c.email = ${email} and c.metadata ->> 'bookingPackage' = 'express-service'
  `;
  assert.equal(bookingLead.count, 1, "The accepted Express request must create one CRM lead with its photo.");

  {
    const adminEmail = `admin-${email}`;
    const adminPassword = randomBytes(24).toString("hex");
    const salt = randomBytes(16).toString("hex");
    const hash = pbkdf2Sync(adminPassword, salt, 210000, 32, "sha256").toString("hex");
    testAdminId = randomUUID();
    await sql`
      insert into admins (id, name, email, password_hash, password_salt)
      values (${testAdminId}, 'Local Launch Test', ${adminEmail}, ${hash}, ${salt})
    `;
    const adminForm = new FormData();
    adminForm.set("email", adminEmail);
    adminForm.set("password", adminPassword);
    const adminLogin = await jsonRequest("/api/admin/login", { method: "POST", body: adminForm });
    assert.equal(adminLogin.response.status, 200, "Local admin credentials must match the test database.");
    const adminCookie = adminLogin.response.headers.get("set-cookie")?.split(";")[0];
    const appointment = concurrentBookings.find(({ response }) => response.ok).body.consultation.appointmentId;
    const schedule = await jsonRequest(`/api/admin/appointments/${appointment}/schedule`, {
      method: "PATCH", headers: { cookie: adminCookie, "Content-Type": "application/json" },
      body: JSON.stringify({ scheduledAt: `${testCapacityDay}T09:15` })
    });
    assert.equal(schedule.response.status, 200, JSON.stringify(schedule.body));
    const [held] = await sql`select held_until from express_booking_slots where appointment_id = ${appointment}`;
    assert.equal(held.held_until, null, "A confirmed slot must not expire.");
    const cancel = await jsonRequest(`/api/admin/appointments/${appointment}`, {
      method: "PATCH", headers: { cookie: adminCookie, "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" })
    });
    assert.equal(cancel.response.status, 200, JSON.stringify(cancel.body));
    const reopened = await jsonRequest(`/api/capacity/express?day=${testCapacityDay}`);
    assert.deepEqual(reopened.body.times, ["09:15", "14:15"], "Cancellation must release capacity.");

    const [subscription] = await sql`
      select s.id from subscriptions s join subscription_orders o on o.id = s.order_id where o.order_no = ${orderNo}
    `;
    const date = swissToday();
    const balanceEndpoint = `/api/admin/subscriptions/${subscription.id}/balance`;
    const contract = {
      periodStart: date, periodEnd: testCapacityDay, usedMinutes: 240, reservedMinutes: 120,
      unusedPaidCreditCents: 12500, reportReference: "Local work report test"
    };
    const recordBalance = (cookie, payload) => jsonRequest(balanceEndpoint, {
      method: "POST", headers: { cookie, "Content-Type": "application/json" }, body: JSON.stringify(payload)
    });
    assert.equal((await recordBalance(customerCookie, contract)).response.status, 401);
    assert.equal((await recordBalance(adminCookie, { ...contract, reservedMinutes: 1000 })).response.status, 400);
    assert.equal((await recordBalance(adminCookie, contract)).response.status, 201);
    const updatedOrders = await fetch(`${base}/customer/orders`, { headers: { cookie: customerCookie } });
    const html = await updatedOrders.text();
    assert.ok(html.includes("Local work report test"), "The verified report should be visible in the customer portal.");
    const visibleText = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    assert.ok(visibleText.includes("10 h available"), "Six hours used or reserved should leave ten available.");
  }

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
  assert.equal(listing.response.status, process.env.NEXT_PUBLIC_AMIGOS_IMMO_ENABLED === "true" ? 200 : 404, `Unexpected property listing response: ${JSON.stringify(listing.body)}`);

  const visualizerForm = new FormData();
  Object.entries({ name: "Launch Test", email, phone: "+41 79 000 00 00", projectType: "Visualizer enquiry", message: "Automated visualizer enquiry submission.", source: "/dienstleistungen/farbe-und-tapete", locale: "en" })
    .forEach(([key, value]) => visualizerForm.set(key, value));
  const visualizer = await jsonRequest("/api/consultations", { method: "POST", body: visualizerForm });
  assert.equal(visualizer.response.status, 200, `Visualizer enquiry failed: ${JSON.stringify(visualizer.body)}`);

  const calculation = await jsonRequest("/api/offer-calculator/quick-calculate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ propertyType: "2_5_apartment", floorAreaM2: 60.5, workScope: "walls_ceilings", condition: "good", furniture: "empty", ceilingHeight: 2.6, customerType: "private", postalCode: "8000", locationCity: "Zurich" })
  });
  assert.equal(calculation.response.status, 200, JSON.stringify(calculation.body));
  calculatorSessionId = calculation.body.sessionId;

  const sendCalculatorCode = () => jsonRequest("/api/offer-calculator/send-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: calculatorSessionId, email, firstName: "Launch", lastName: "Test", phone: "+41 79 000 00 00", address: "Teststrasse 1", consent: true })
  });
  assert.equal((await sendCalculatorCode()).response.status, 400, "A photo must be required before verification.");
  const photoForm = new FormData();
  photoForm.set("sessionId", calculatorSessionId);
  photoForm.set("photo", photo, "test.png");
  const photoUpload = await jsonRequest("/api/offer-calculator/photos", { method: "POST", body: photoForm });
  assert.equal(photoUpload.response.status, 200, JSON.stringify(photoUpload.body));
  const calculatorCode = await sendCalculatorCode();
  assert.equal(calculatorCode.response.status, 200, JSON.stringify(calculatorCode.body));
  assert.match(calculatorCode.body.developmentCode || "", /^\d{4}$/);

  const verified = await jsonRequest("/api/offer-calculator/verify-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: calculatorSessionId, code: calculatorCode.body.developmentCode })
  });
  assert.equal(verified.response.status, 200, JSON.stringify(verified.body));
  assert.equal(verified.body.breakdown.status, "AWAITING_TRAVEL");
  assert.equal(verified.body.breakdown.lines.find(line => line.id === "travel").netCents, null);
  assert.ok(verified.body.breakdown.beforeTravel.grossCents > 0);
  assert.equal(verified.body.breakdown.grossCents, null);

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

  console.log("Local flow checks passed: account linking, subscription balances, Express collision, confirmation and cancellation, CRM photo, and calculator verification and CRM reuse.");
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
    if (testCapacityDay) await sql`delete from execution_capacity where work_day = ${testCapacityDay}::date`;
    if (propertyIds.length) await sql`delete from properties where id in ${sql(propertyIds)}`;
    if (calculatorSessionId) await sql`delete from offer_calculator_sessions where id = ${calculatorSessionId}`;
    await sql`delete from subscriptions where order_id in (select id from subscription_orders where email = ${email})`;
    await sql`delete from subscription_orders where email = ${email}`;
    await sql`delete from customer_registration_codes where email = ${email}`;
    await sql`delete from customers where email = ${email}`;
    if (testAdminId) await sql`delete from admins where id = ${testAdminId}`;
  } finally {
    await sql.end();
  }
}
