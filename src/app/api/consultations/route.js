import { amigosImmoEnabled } from "@/lib/amigosImmo";
import { NextResponse } from "next/server";
import { createConsultationRequest, appointmentReference } from "@/lib/customerStore";
import { notifyRequest } from "@/lib/requestNotifications";
import { SESSION_COOKIE, verifyCustomerSession } from "@/lib/session";
import { cleanText, validateConsultationInput } from "@/lib/validation";
import { getOnlineBookingPackage } from "@/lib/onlineBooking";
import { validExpressSlot } from "@/lib/expressBookingSlots";
import { amountIncludingVat } from "@/lib/subscriptionCatalog";

import { validWorkDate, validConsultationPreference } from "@/lib/workDates";
import { damageCategories, requestDetails } from "@/lib/requestFields";
import { enforceRateLimit, rateLimitResponse, requestClientKey } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(request) {
  if (Number(request.headers.get("content-length")) > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }
  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Form data is required." }, { status: 400 });
  const source = typeof formData.get("source") === "string" ? formData.get("source").slice(0, 150) : null;
  const bookingPackageId = cleanText(formData.get("bookingPackage"));
  const bookingPackage = getOnlineBookingPackage(bookingPackageId);
  const isExpress = bookingPackage?.id === "express-service";
  const isEnquiry = Boolean(bookingPackage && !isExpress && formData.get("bookingIntent") === "enquiry");
  if (bookingPackageId && !bookingPackage) {
    return NextResponse.json({ error: "Select a valid service package." }, { status: 400 });
  }
  if (source === "/online-booking" && !bookingPackage) {
    return NextResponse.json({ error: "Select a service package." }, { status: 400 });
  }
  const projectType = bookingPackage?.projectType || formData.get("projectType") || formData.get("Project type");
  const suppliedMessage = formData.get("message") || formData.get("Message");
  const optionalDescription = bookingPackage || ["Damage report", "Partner application"].includes(projectType);
  const validation = validateConsultationInput({
    name: formData.get("name") || formData.get("Name"),
    email: formData.get("email") || formData.get("Email"),
    projectType,
    message: optionalDescription && !String(suppliedMessage || "").trim() ? "No description provided." : suppliedMessage
  });

  if (!validation.valid) {
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors: validation.errors }, { status: 400 });
  }

  if (!amigosImmoEnabled && ["Property listing", "Property enquiry"].includes(validation.values.projectType)) {
    return NextResponse.json({ error: "Property enquiries are currently unavailable." }, { status: 404 });
  }

  const limit = await enforceRateLimit({ scope: "consultation", key: requestClientKey(request, validation.values.email), limit: 10, windowSeconds: 60 * 60 });
  if (!limit.allowed) return rateLimitResponse(NextResponse, limit);

  const execution = formData.get("requestPurpose") === "Execution";
  const consultationDay = formData.get("consultationDay") || "";
  const consultationTime = formData.get("consultationTime") || "";
  const propertyLocation = cleanText(formData.get("propertyLocation"));
  const bookingNotes = cleanText(formData.get("bookingNotes"));
  if (bookingPackage && ((!isEnquiry && (!consultationDay || !consultationTime)) || !propertyLocation || propertyLocation.length > 150)) {
    return NextResponse.json({ error: "Complete the package, appointment, and property location fields." }, { status: 400 });
  }
  if (bookingPackage && (execution || (isExpress && !validExpressSlot(consultationDay, consultationTime)) || formData.get("privacyConsent") !== "yes")) {
    return NextResponse.json({ error: "Choose a valid appointment time and accept the privacy notice." }, { status: 400 });
  }
  if (!validConsultationPreference(consultationDay, consultationTime)) return NextResponse.json({error:"Invalid consultation date or time."}, {status:400});
  if (!execution && consultationDay) validation.values.message += `\nConsultation preference (Europe/Zurich): ${consultationDay} ${consultationTime}. Pending team confirmation.`;
  const workDay = execution ? formData.get("workDay") : "";
  if (execution && !["Property Preservation","Painting","Plastering","Renovation","Other"].includes(validation.values.projectType)) return new Response(null,{status:400});
  const workEnd = execution ? formData.get("workEnd") || workDay : "";
  if (workEnd && (!workDay || !validWorkDate(workEnd) || workEnd < workDay || (Date.parse(workEnd)-Date.parse(workDay))/86400000 > 365)) return new Response(null,{status:400});
  if (workDay && !validWorkDate(workDay)) return new Response(null,{status:400});
  if (execution) validation.values.message += "\nExecution start preference: " + (workDay || "Arrange with team") + (workEnd && workEnd !== workDay ? " – " + workEnd : "");
  const damageType = validation.values.projectType === "Damage report" ? formData.get("damage") : null;
  const damageService = damageType ? damageCategories[damageType] : null;
  const preferredInspectionDate = damageType ? formData.get("preferredInspectionDate") : null;
  const preferredInspectionTime = damageType ? formData.get("preferredInspectionTime") : null;
  if ((preferredInspectionDate && !validWorkDate(preferredInspectionDate))
      || (preferredInspectionTime && !validConsultationPreference(preferredInspectionDate, preferredInspectionTime))) {
    return NextResponse.json({ error: "Enter a valid preferred inspection date." }, { status: 400 });
  }
  let attachment;
  if (validation.values.projectType === "Property listing") {
    const type = formData.get("propertyType");
    const purpose = formData.get("purpose");
    const region = cleanText(formData.get("region"));
    if (!["House", "Apartment", "Commercial property"].includes(type) || !["Sell", "Rent"].includes(purpose) || !region || region.length > 120) {
      return NextResponse.json({ error: "Invalid listing details." }, { status: 400 });
    }
    const details = [type, purpose, region, validation.values.message];
    if (formData.get("updates")) details.push("Requested project updates.");
    if (formData.get("longTerm")) details.push("Interested in a long-term partnership.");
    validation.values.message = details.join("\n");
  }
  const details = requestDetails(validation.values.projectType, formData);
  if (!details) return NextResponse.json({ error: "Invalid request details." }, { status: 400 });
  if (details.length) validation.values.message = [...details, validation.values.message].join("\n");
  if (bookingPackage || ["Property listing", "Damage report", "Partner application", "Visualizer enquiry"].includes(validation.values.projectType)) {
    const file = formData.get("upload");
    if (file?.size) {
      if (file.size > 3 * 1024 * 1024) return NextResponse.json({ error: "File too large." }, { status: 413 });
      const bytes = Buffer.from(await file.arrayBuffer());
      const signatures = { "image/jpeg": "ffd8ff", "image/png": "89504e470d0a1a0a", "application/pdf": "255044462d" };
      const signature = Object.hasOwn(signatures, file.type) && signatures[file.type];
      if (!signature || !bytes.subarray(0, signature.length / 2).equals(Buffer.from(signature, "hex"))) {
        return NextResponse.json({ error: "Unsupported attachment." }, { status: 415 });
      }
      attachment = { type: file.type, bytes };
    }
  }
  const session = await verifyCustomerSession(request.cookies.get(SESSION_COOKIE)?.value);
  const phone = cleanText(formData.get("phone") || formData.get("Phone"));
  let result;

  try {
    result = await createConsultationRequest({
      customerEmail: session?.email,
      ...validation.values,
      attachment,
      workDay,
      execution,
      workEnd,
      consultationDay: consultationDay || preferredInspectionDate || "",
      consultationTime: consultationTime || preferredInspectionTime || "",
      appointmentTitle: bookingPackage ? `Online booking: ${bookingPackage.name}` : undefined,
      enquiryOnly: isEnquiry,
      crmService: damageService || bookingPackage?.name,
      metadata: { publicRequest: true, locale: ["de","en","es"].includes(formData.get("locale")) ? formData.get("locale") : "de",
        source,
        ...(damageService ? { serviceCategory: "Damage & Service", damageType, damageService, preferredInspectionDate: preferredInspectionDate || null, preferredInspectionTime: preferredInspectionTime || null } : {}),
        ...(bookingPackage ? {
          bookingPackage: bookingPackage.id,
          bookingPackageName: bookingPackage.name,
          propertyLocation,
          preferredDate: consultationDay,
          preferredTime: consultationTime,
          timezone: "Europe/Zurich",
          bookingNotes,
          ...(isExpress ? { durationMinutes: 240, priceNetCents: 45000, priceGrossCents: amountIncludingVat(45000) } : {}),
          privacyAcceptedAt: new Date().toISOString()
        } : {}) },
      phone
    });

    try {
      await notifyRequest(result.consultation.id);
    } catch (emailError) {
      console.error("Consultation notification e-mail failed:", emailError);
    }
  } catch (error) {
    if (error.code === "EXPRESS_SLOT_UNAVAILABLE") return NextResponse.json({ error: error.message }, { status: 409 });
    if (error.code === "WORK_DAY_UNAVAILABLE") return NextResponse.json({error:"This date is no longer available."},{status:409});
    console.error("Consultation request failed:", error);
    return NextResponse.json({ error: "Unable to save your enquiry right now." }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    message: "Your enquiry has been saved.",
    ...result,
    bookingReference: result.consultation.appointmentId
      ? appointmentReference({ id: result.consultation.appointmentId, date: consultationDay })
      : undefined
  });
}
