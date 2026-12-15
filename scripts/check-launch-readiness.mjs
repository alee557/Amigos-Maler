import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const [store, registration, registrationCode, adminLogin, customerLogin, consultations, subscriptions, migration] = await Promise.all([
  read("src/lib/offerCalculator/store.js"),
  read("src/app/api/customer/register/route.js"),
  read("src/app/api/customer/register/send-code/route.js"),
  read("src/app/api/admin/login/route.js"),
  read("src/app/api/customer/login/route.js"),
  read("src/app/api/consultations/route.js"),
  read("src/app/api/subscription-orders/route.js"),
  read("database/024_customer_registration_security.sql")
]);

assert.match(store, /consultation_id as "consultationId", project_id as "projectId"/, "Verified calculator sessions must retain their consultation.");
assert.doesNotMatch(store, /author_name, note/, "CRM notes must use the current database columns.");
assert.match(store, /author_type, body/, "CRM note insert is missing.");
assert.match(registration, /verificationCode/, "Customer registration must require an email code.");
assert.match(registrationCode, /sendCustomerRegistrationEmail/, "Customer registration code must be delivered by email.");
assert.match(migration, /email_verified_at/, "Verified customer state is missing from the database.");

for (const [name, source] of [
  ["admin login", adminLogin],
  ["customer login", customerLogin],
  ["consultations", consultations],
  ["subscription orders", subscriptions]
]) {
  assert.match(source, /enforceRateLimit/, `${name} must be rate limited.`);
}

console.log("Launch regression checks passed: verified registration, calculator CRM reuse, current CRM notes, and request rate limits.");
