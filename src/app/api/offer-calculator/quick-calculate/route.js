import { NextResponse } from "next/server";
import { createOrUpdateCalculation } from "@/lib/offerCalculator/store";
import { calculateMeasuredQuote, validateMeasuredQuote } from "@/lib/offerCalculator/measuredQuote";
import { loadMeasuredPricing } from "@/lib/offerCalculator/pricingStore";
import { quickQuoteAvailable } from "@/lib/offerCalculator/quickQuoteAvailability";

export async function POST(request) {
  if (!quickQuoteAvailable()) {
    return NextResponse.json({ error: "Online estimates are currently unavailable. Please request an individual quotation." }, { status: 503 });
  }

  try {
    const payload = await request.json().catch(() => null);
    if (!payload || typeof payload !== "object") return NextResponse.json({ error: "Provide your project details." }, { status: 400 });
    const { input, error } = validateMeasuredQuote(payload);
    if (error) return NextResponse.json({ error }, { status: 400 });

    const { settings, revision } = await loadMeasuredPricing();
    const measuredQuote = calculateMeasuredQuote(input, settings, null, revision);
    const components = input.workScope === "walls_ceilings" ? ["walls", "ceilings"] : [input.workScope];
    const project = {
      mode: "CALCULATE",
      propertyType: input.propertyType === "commercial" ? "commercial" : input.propertyType === "other" ? "other" : "apartment",
      components,
      services: components.map(component => component === "walls" ? "wall_paint_2_coats" : "ceiling_paint_2_coats"),
      quantities: { floorAreaM2: input.floorAreaM2, ...input.extras },
      projectNotes: typeof payload.projectNotes === "string" ? payload.projectNotes.trim().slice(0, 2000) : ""
    };
    const result = await createOrUpdateCalculation(project, {
      condition: input.condition, postalCode: input.postalCode,
      locationCity: typeof payload.locationCity === "string" ? payload.locationCity.trim().slice(0, 120) : "",
      source: "QUICK_QUOTE", measuredQuote
    });

    return NextResponse.json({ sessionId: result.sessionId, status: result.status, currency: result.currency });
  } catch (error) {
    console.error("quick-calculate error:", error);
    return NextResponse.json({ error: "Failed to calculate estimate." }, { status: 500 });
  }
}
