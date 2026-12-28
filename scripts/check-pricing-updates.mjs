import assert from "node:assert/strict";
import { normalizePricingUpdates } from "../src/lib/offerCalculator/pricingValidation.js";

const settings = { house_base_price: 6500 };

assert.deepEqual(normalizePricingUpdates([{ key: "house_base_price", value: "7200" }], settings), [
  { key: "house_base_price", value: 7200 }
]);
assert.throws(() => normalizePricingUpdates([{ key: "not_a_price", value: 1 }], settings), /Unknown pricing key/);
assert.throws(() => normalizePricingUpdates([{ key: "house_base_price", value: -1 }], settings), /Invalid value/);
assert.throws(() => normalizePricingUpdates([{ key: "house_base_price", value: Infinity }], settings), /Invalid value/);

console.log("Pricing update validation passed.");

const { calculateMeasuredQuote, MEASURED_DEFAULTS, validateMeasuredQuote } =
  await import("../src/lib/offerCalculator/measuredQuote.js");
const example = {
  propertyType: "3_5_apartment", workScope: "walls_ceilings", condition: "good",
  furniture: "empty", ceilingHeight: 2.8, customerType: "private", postalCode: "4500",
  roomAreas: [24, 18, 18], extras: { door_two_frame: 2 }
};
const { input } = validateMeasuredQuote(example);
assert.equal(input.floorAreaM2, 60);
const measured = calculateMeasuredQuote(input, MEASURED_DEFAULTS, 25);
assert.deepEqual(
  [measured.netCents, measured.vatCents, measured.grossCents],
  [347000, 28107, 375107]
);
assert.equal(calculateMeasuredQuote({ ...input, furniture: "prepared" }, MEASURED_DEFAULTS, 25).grossCents, 425107);
for (const change of [{ furniture: "heavy" }, { ceilingHeight: 2.81 }, { specialWork: ["mould"] }, { extras: { built_in: 1 } }]) {
  assert.equal(calculateMeasuredQuote({ ...input, ...change }, MEASURED_DEFAULTS, 25).grossCents, null);
}
assert.ok(validateMeasuredQuote({ ...example, extras: { door_two_frame: 1.5 } }).error);
assert.ok(validateMeasuredQuote({ ...example, extras: { door_two_frame: 1, door_frame: 1 } }).error);
console.log("PDF pages 10–14 measured quote example and manual review checks passed.");

const { applyAgreedTravel, normalizeQuoteTravel, validAgreedKilometres } =
  await import("../src/lib/offerCalculator/measuredQuote.js");
const pending = calculateMeasuredQuote(input, MEASURED_DEFAULTS, null);
assert.equal(pending.status, "AWAITING_TRAVEL");
assert.equal(pending.grossCents, null);
assert.deepEqual(pending.beforeTravel, { netCents: 344000, vatCents: 27864, grossCents: 371864 });
assert.equal(calculateMeasuredQuote({ ...input, furniture: "prepared" }, MEASURED_DEFAULTS, null).beforeTravel.grossCents, 421864);
assert.equal(calculateMeasuredQuote({ ...input, furniture: "heavy" }, MEASURED_DEFAULTS, null).beforeTravel, null);
assert.deepEqual(normalizeQuoteTravel({ ...pending, beforeTravel: undefined }).beforeTravel, pending.beforeTravel);
assert.equal(applyAgreedTravel(pending, 25).grossCents, 375107);
assert.equal(applyAgreedTravel(pending, 0).grossCents, 371864);
assert.equal(applyAgreedTravel(calculateMeasuredQuote({ ...input, furniture: "heavy" }, MEASURED_DEFAULTS, null), 25).status, "MANUAL_REVIEW");
const { agreedKm: _legacyKm, ...oldPostcodeEstimate } = measured;
assert.equal(normalizeQuoteTravel(oldPostcodeEstimate).status, "AWAITING_TRAVEL");
assert.ok(validAgreedKilometres(12.25));
assert.equal(validAgreedKilometres(-1), false);
assert.equal(validAgreedKilometres(12.255), false);
console.log("Agreed travel, pending price and older postcode snapshots passed.");
