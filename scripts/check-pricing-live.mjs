import assert from "node:assert/strict";
import postgres from "postgres";
import { ADMIN_SESSION_COOKIE, createAdminSession } from "../src/lib/session.js";

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";
const adminToken = await createAdminSession("pricing-check@amigos-maler.ch");
const cookie = `${ADMIN_SESSION_COOKIE}=${adminToken}`;
const createdSessions = [];
const sql = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL, { max: 1, prepare: false }) : null;
const testKey = "2_5_room_apartment_base_price";
let originalValue;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { cookie, ...(options.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  assert.equal(response.ok, true, `${path} failed (${response.status}): ${JSON.stringify(body)}`);
  return body;
}

async function quickQuote() {
  const result = await request("/api/offer-calculator/quick-calculate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      propertyType: "2_5_apartment",
      livingArea: "51_70",
      workScope: "walls_ceilings",
      condition: "good",
      specialWork: [],
      postalCode: "",
      locationCity: "Zurich"
    })
  });
  createdSessions.push(result.sessionId);
  return result.priceRange;
}

async function save(value) {
  return request("/api/admin/pricing-settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ updates: [{ key: testKey, value }] })
  });
}

try {
  const initial = await request("/api/admin/pricing-settings");
  originalValue = Number(initial.settings[testKey]);
  assert.ok(Number.isFinite(originalValue), "Baseline pricing value is missing.");

  const baselineQuote = await quickQuote();
  const testValue = originalValue + 137;
  const updated = await save(testValue);
  assert.equal(Number(updated.settings[testKey]), testValue, "Admin update was not persisted.");

  const updatedQuote = await quickQuote();
  assert.notEqual(updatedQuote, baselineQuote, "Public calculator quote did not change after the admin update.");

  await save(originalValue);
  const restoredQuote = await quickQuote();
  assert.equal(restoredQuote, baselineQuote, "Public calculator quote did not return to its original value.");

  console.log(`Live calculator pricing passed: ${baselineQuote} → ${updatedQuote} → ${restoredQuote}`);
} finally {
  if (Number.isFinite(originalValue)) await save(originalValue).catch(() => {});
  if (sql) {
    for (const sessionId of createdSessions) {
      await sql`delete from offer_calculator_sessions where id = ${sessionId}`.catch(() => {});
    }
    await sql.end({ timeout: 2 });
  }
}
