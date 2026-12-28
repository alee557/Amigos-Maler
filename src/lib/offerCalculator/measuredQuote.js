import { SWISS_VAT_RATE } from "../subscriptionCatalog.js";

export const ROOM_GUIDE = [
  ["1_apartment", "1", "20–35"],
  ["1_5_apartment", "1.5", "20–50"],
  ["2_5_apartment", "2.5", "40–80"],
  ["3_5_apartment", "3.5", "55–115"],
  ["4_5_apartment", "4.5", "80–160"],
  ["5_5_apartment", "5.5", "90–170"],
  ["6_5_apartment", "6.5", "120–180"]
];

export const MEASURED_EXTRAS = [
  ["door_one", "Tür einseitig ohne Rahmen", "pcs", 150],
  ["door_two", "Tür beidseitig ohne Rahmen", "pcs", 250],
  ["door_frame", "Türrahmen separat", "pcs", 120],
  ["door_one_frame", "Tür einseitig inkl. Rahmen", "pcs", 270],
  ["door_two_frame", "Tür beidseitig inkl. Rahmen", "pcs", 370],
  ["window_frame", "Fensterrahmen innen", "pcs", 150],
  ["window_complete", "Fenster komplett innen", "pcs", 250],
  ["window_sill", "Fensterbank", "pcs", 75],
  ["radiator_small", "Heizkörper klein", "pcs", 150],
  ["radiator_large", "Heizkörper gross", "pcs", 250],
  ["heating_pipe", "Heizungsleitungen", "lm", 25],
  ["skirting", "Sockelleisten streichen", "lm", 12],
  ["wood_panelling", "Holztäfer streichen", "m²", 35],
  ["built_in", "Einbauschrank", "pcs", null],
  ["accent", "Akzentwand", "m²", 5],
  ["latex", "Latexfarbe", "m²", 6],
  ["wallpaper_remove", "Tapeten entfernen", "m²", 12],
  ["wallpaper_install", "Tapeten anbringen", "m²", 25],
  ["decorative_finish", "Dekorative Strukturen", "m²", null],
  ["special_material", "Spezialmaterial / Sonderarbeit", "m²", null]
].map(([id, label, unit, rate]) => ({ id, label, unit, rate, key: "quick_extra_" + id }));

export const MEASURED_EXTRA_ENGLISH_LABELS = {
  door_one: "Door, one side without frame",
  door_two: "Door, both sides without frame",
  door_frame: "Door frame separately",
  door_one_frame: "Door, one side including frame",
  door_two_frame: "Door, both sides including frame",
  window_frame: "Interior window frame",
  window_complete: "Complete interior window",
  window_sill: "Window sill",
  radiator_small: "Small radiator",
  radiator_large: "Large radiator",
  heating_pipe: "Heating pipes",
  skirting: "Paint skirting boards",
  wood_panelling: "Paint wood panelling",
  built_in: "Built-in cabinet",
  accent: "Accent wall",
  latex: "Latex paint",
  wallpaper_remove: "Remove wallpaper",
  wallpaper_install: "Install wallpaper",
  decorative_finish: "Decorative finishes",
  special_material: "Special materials or work"
};

export const QUICK_SCOPE = {
  walls: "walls_modifier", ceilings: "ceilings_modifier", walls_ceilings: "walls_and_ceilings_modifier"
};
export const QUICK_CONDITION = {
  good: "good_condition_modifier", minor_repairs: "minor_repairs_modifier", renovation: "renovation_modifier"
};
export const MEASURED_RATE_FIELDS = [
  { key: "quick_area_rate", label: "Nettowohnfläche", unit: "CHF/m² netto", rate: 45 },
  { key: "quick_standard_ceiling", label: "Maximale Standard-Raumhöhe", unit: "m", rate: 2.8 },
  { key: "quick_travel_rate", label: "Renovationsfahrt", unit: "CHF/km netto", rate: 1.2 },
  { key: "quick_furniture_gross", label: "Möbelpauschale je Wohnung", unit: "CHF brutto", rate: 500 },
  ...MEASURED_EXTRAS.filter(({ rate }) => rate !== null).map(item => ({ ...item, unit: "CHF/" + item.unit + " netto" }))
];
export const MEASURED_DEFAULTS = Object.fromEntries(MEASURED_RATE_FIELDS.map(({ key, rate }) => [key, rate]));

export function validArea(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 10000;
}

export function validateMeasuredQuote(input) {
  const { propertyType, workScope, condition, furniture, ceilingHeight, customerType, postalCode } = input;
  if (!ROOM_GUIDE.some(([id]) => id === propertyType) && !["larger", "commercial", "other"].includes(propertyType)) {
    return { error: "Select a property category." };
  }
  const roomAreas = input.roomAreas ?? [];
  if (!Array.isArray(roomAreas) || roomAreas.length > 50 || !roomAreas.every(validArea)) {
    return { error: "Enter a valid area for each room." };
  }
  const floorAreaM2 = roomAreas.length ? Math.round(roomAreas.reduce((total, area) => total + area, 0) * 100) / 100 : input.floorAreaM2;
  if (!validArea(floorAreaM2)) return { error: "Enter the actual net floor area in m²." };
  if (!Object.hasOwn(QUICK_SCOPE, workScope) || !Object.hasOwn(QUICK_CONDITION, condition)
      || !["empty", "prepared", "heavy"].includes(furniture) || !["private", "business"].includes(customerType)
      || !validArea(ceilingHeight) || ceilingHeight > 30 || !/^\d{4}$/.test(postalCode)) {
    return { error: "Complete the work scope, condition, furniture, ceiling height, customer type and Swiss postal code." };
  }
  const extras = input.extras ?? {};
  if (!extras || typeof extras !== "object" || Array.isArray(extras)
      || Object.entries(extras).some(([id, quantity]) => {
        const item = MEASURED_EXTRAS.find((candidate) => candidate.id === id);
        return !item || typeof quantity !== "number" || !Number.isFinite(quantity)
          || quantity < 0 || quantity > 10000 || (item.unit === "pcs" && !Number.isInteger(quantity));
      })) {
    return { error: "Use whole pieces and non-negative measurements for extras." };
  }
  if (extras.door_frame && (extras.door_one_frame || extras.door_two_frame)) {
    return { error: "Use either separate door-frame pricing or a door variant including the frame. Describe separately priced frames in the notes if these differ." };
  }
  if (extras.window_frame && extras.window_complete) {
    return { error: "Use either a complete window or a frame-only variant. Describe any separate frames in the notes." };
  }
  const specialWork = input.specialWork ?? [];
  if (!Array.isArray(specialWork) || specialWork.length > 20 || specialWork.some(item => typeof item !== "string" || item.length > 80)) {
    return { error: "Choose valid additional work." };
  }
  return { input: { propertyType, workScope, condition, furniture, ceilingHeight, customerType, postalCode, floorAreaM2, roomAreas, extras, specialWork,
    surface: input.surface === "complex" ? "complex" : "standard",
    finish: input.finish === "custom" ? "custom" : "white"
  } };
}

export function calculateMeasuredQuote(input, settings, travelKm, revision = "0") {
  const rate = (key, fallback) => settings[key] ?? MEASURED_DEFAULTS[key] ?? fallback;
  const scope = rate(QUICK_SCOPE[input.workScope], 1);
  const condition = rate(QUICK_CONDITION[input.condition], 1);
  const vatRate = SWISS_VAT_RATE;
  const lines = [{
    id: "painting", label: "Malerarbeiten", unit: "m²", quantity: input.floorAreaM2,
    unitRateChf: rate("quick_area_rate"),
    netCents: Math.round(input.floorAreaM2 * rate("quick_area_rate") * scope * condition * 100)
  }];
  for (const item of MEASURED_EXTRAS) {
    const quantity = input.extras[item.id];
    if (!quantity) continue;
    const unitRateChf = item.rate === null ? null : rate(item.key);
    lines.push({ id: item.id, label: item.label, unit: item.unit, quantity, unitRateChf,
      netCents: unitRateChf === null ? null : Math.round(quantity * unitRateChf * 100) });
  }
  const travelRate = rate("quick_travel_rate");
  lines.push({ id: "travel", label: AGREED_TRAVEL_LABEL, unit: "km", quantity: null, unitRateChf: travelRate, netCents: null });
  const furnitureGrossCents = input.furniture === "prepared" ? Math.round(rate("quick_furniture_gross") * 100) : 0;
  const furnitureNetCents = Math.round(furnitureGrossCents / (1 + vatRate));
  if (input.furniture === "prepared") lines.push({ id: "furniture", label: "Möbelpauschale", unit: "Wohnung", quantity: 1, netCents: furnitureNetCents });
  const standardCeiling = rate("quick_standard_ceiling");
  const reasons = [
    ...(!ROOM_GUIDE.some(([id]) => id === input.propertyType) || input.customerType === "business" ? ["Objekt individuell beurteilen"] : []),
    ...(input.furniture === "heavy" ? ["Stark möbliert"] : []),
    ...(input.ceilingHeight > standardCeiling ? ["Raumhöhe über " + standardCeiling.toFixed(2) + " m"] : []),
    ...(input.surface === "complex" || input.specialWork.some(item => !["wallpaper_removal"].includes(item)) ? ["Untergrund oder Schaden individuell prüfen"] : []),
    ...(input.finish === "custom" && !input.extras.accent && !input.extras.latex ? ["Gewünschte Farbe oder Beschichtung individuell prüfen"] : []),
    ...lines.filter(item => item.id !== "travel" && item.netCents === null).map(item => item.label)
  ];
  return applyAgreedTravel({
    model: "net-living-area-v1", revision, input, scope, condition, standardCeiling, vatRate, lines, reasons,
    furnitureGrossCents
  }, travelKm);
}

const AGREED_TRAVEL_LABEL = "Anfahrt (vereinbarte Kilometer)";

export function validAgreedKilometres(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 10000
    && Math.abs(value * 100 - Math.round(value * 100)) < 1e-7;
}

export function applyAgreedTravel(quote, agreedKm) {
  const travel = quote.lines.find(line => line.id === "travel");
  const lines = quote.lines.map(line => line.id === "travel" ? {
    ...line, label: AGREED_TRAVEL_LABEL, quantity: agreedKm,
    netCents: agreedKm === null ? null : Math.round(agreedKm * travel.unitRateChf * 100)
  } : line);
  const furnitureNetCents = lines.find(line => line.id === "furniture")?.netCents || 0;
  const furnitureGrossCents = quote.furnitureGrossCents ?? Math.round(furnitureNetCents * (1 + quote.vatRate));
  const otherNetCents = lines.reduce((total, item) => total + (item.netCents ?? 0), 0) - furnitureNetCents;
  const netCents = otherNetCents + furnitureNetCents;
  const vatCents = Math.round(otherNetCents * quote.vatRate) + furnitureGrossCents - furnitureNetCents;
  const grossCents = netCents + vatCents;
  const reviewReasons = quote.reasons.filter(reason => ![
    travel.label, AGREED_TRAVEL_LABEL, "Projektumfang individuell kalkulieren"
  ].includes(reason));
  if (grossCents > 2147483647) reviewReasons.push("Projektumfang individuell kalkulieren");
  const status = reviewReasons.length ? "MANUAL_REVIEW" : agreedKm === null ? "AWAITING_TRAVEL" : "ESTIMATE";
  return {
    ...quote, agreedKm, furnitureGrossCents, lines, status,
    reasons: agreedKm === null ? [...reviewReasons, AGREED_TRAVEL_LABEL] : reviewReasons,
    beforeTravel: status === "AWAITING_TRAVEL" ? { netCents, vatCents, grossCents } : null,
    netCents: status === "ESTIMATE" ? netCents : null,
    vatCents: status === "ESTIMATE" ? vatCents : null,
    grossCents: status === "ESTIMATE" ? grossCents : null
  };
}

export function normalizeQuoteTravel(quote) {
  // Earlier snapshots used postal zones. Those distances require explicit confirmation.
  if (!quote) return quote;
  if (!Object.hasOwn(quote, "agreedKm") || (quote.status === "AWAITING_TRAVEL" && !quote.beforeTravel)) {
    return applyAgreedTravel(quote, null);
  }
  return quote;
}
