import { validConsultationPreference } from "@/lib/workDates";
import { NextResponse } from "next/server";
import { createSubscriptionOrder } from "@/lib/orderStore";
import { sendProjectEnquiryEmail, sendServiceEmail } from "@/lib/offerCalculator/email";
import { SESSION_COOKIE, verifyCustomerSession } from "@/lib/session";
import { enforceRateLimit, rateLimitResponse, requestClientKey } from "@/lib/rateLimit";

export const runtime = "nodejs";

function text(formData, key, max = 300) {
  return String(formData.get(key) || "").trim().slice(0, max);
}

export async function POST(request) {
  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({error:"Form data is required."},{status:400});

  const session = await verifyCustomerSession(request.cookies.get(SESSION_COOKIE)?.value);
  const values = {
    planId: text(formData,"planId",50),
    billingInterval: text(formData,"billingInterval",20),
    name: text(formData,"name",100),
    email: text(formData,"email",160),
    phone: text(formData,"phone",50),
    propertyAddress: text(formData,"propertyAddress",200),
    notes: text(formData,"notes",1000),
    locale: text(formData,"locale",5),
    preferredDate: text(formData,"preferredDate",10),
    preferredTime: text(formData,"preferredTime",5),
  };
  if (!values.name || !/^\S+@\S+\.\S+$/.test(values.email) || !values.propertyAddress || formData.get("terms") !== "accepted") {
    return NextResponse.json({error:"Complete your contact, property and terms details."},{status:400});
  }

  if (!validConsultationPreference(values.preferredDate, values.preferredTime)) return NextResponse.json({ error: "Select a valid preferred appointment." }, { status: 400 });

  const limit = await enforceRateLimit({ scope: "subscription-order", key: requestClientKey(request, values.email), limit: 5, windowSeconds: 60 * 60 });
  if (!limit.allowed) return rateLimitResponse(NextResponse, limit);

  try {
    const result = await createSubscriptionOrder({customerEmail:session?.email,...values});
    if (result.error) return NextResponse.json({error:result.error},{status:400});

    const { order } = result;
    const summary = `${order.planName} — ${order.billingInterval} — ${(order.amountCents/100).toFixed(2)} ${order.currency}`;
    const deliveries = await Promise.allSettled([
      sendServiceEmail(order.email,"Amigos – subscription order confirmed",`Thank you. Your order ${order.orderNo} has been received and confirmed. ${summary}. Our team will contact you regarding activation.`,`subscription-customer-${order.id}`),
      sendProjectEnquiryEmail({name:values.name,email:order.email,phone:values.phone,projectType:"Subscription order",message:`${order.orderNo}\n${summary}\nProperty: ${values.propertyAddress}`,deliveryKey:`subscription-staff-${order.id}`})
    ]);
    if (deliveries.some((delivery) => delivery.status === "rejected" || delivery.value === false || delivery.value?.delivered === false)) {
      console.warn(`Subscription ${order.orderNo} was saved, but one or more notification e-mails were not delivered.`);
    }
    return NextResponse.json({ok:true,order});
  } catch (error) {
    console.error("Subscription order failed:",error);
    return NextResponse.json({error:"Unable to place the order right now."},{status:500});
  }
}
