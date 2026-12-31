import crypto from "node:crypto";
import { sql } from "@/lib/db";
import { normalizeEmail } from "@/lib/validation";
import { getSubscriptionPlan, subscriptionAmount } from "@/lib/subscriptionCatalog";

function orderNumber() {
  const year = new Date().getUTCFullYear();
  return `AMG-${year}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function createSubscriptionOrder({ customerEmail, planId, billingInterval, name, email, phone, propertyAddress, notes, locale, preferredDate, preferredTime }) {
  const plan = getSubscriptionPlan(planId);
  if (!plan) return { error: "Select a valid subscription plan." };
  if (!["monthly", "annual"].includes(billingInterval)) return { error: "Select a valid billing interval." };

  const normalizedEmail = normalizeEmail(customerEmail || email);
  const [customer] = await sql`select id, name, email from customers where email=${normalizedEmail} limit 1`;
  const consultationId = preferredDate ? crypto.randomUUID() : null;
  const bookingCustomerId = customerEmail ? customer?.id || null : null;
  const orderId = crypto.randomUUID();
  const subscriptionId = crypto.randomUUID();
  const projectId = crypto.randomUUID();
  const orderNo = orderNumber();
  const amountCents = subscriptionAmount(plan, billingInterval);
  const safeName = String(customer?.name || name).trim();
  const safeEmail = customer?.email || normalizeEmail(email);

  await sql.begin(async (transaction) => {
    if (consultationId) {
      const metadata = { bookingPackage: plan.id, bookingPackageName: plan.name, preferredDate, preferredTime, propertyLocation: propertyAddress, orderNo, publicRequest: true };
      await transaction`
        insert into consultations (id, customer_id, name, email, phone, project_type, message, source, metadata)
        values (${consultationId}, ${bookingCustomerId}, ${safeName}, ${safeEmail}, ${phone || null},
          'Property Preservation', ${notes || "Subscription appointment request"}, '/bestellen', ${transaction.json(metadata)})
      `;
      await transaction`
        insert into appointments (id, customer_id, consultation_id, title, date, time, status)
        values (${crypto.randomUUID()}, ${bookingCustomerId}, ${consultationId}, ${plan.name + " consultation"}, ${preferredDate}, ${preferredTime}, 'PENDING')
      `;
    }
    await transaction`
      insert into subscription_orders
        (id,order_no,customer_id,name,email,phone,property_address,plan_id,plan_name,billing_interval,amount_cents,currency,status,terms_accepted_at,notes,metadata)
      values
        (${orderId},${orderNo},${customer?.id || null},${safeName},${safeEmail},${phone || null},${propertyAddress},${plan.id},${plan.name},${billingInterval},${amountCents},'CHF','CONFIRMED',now(),${notes || null},${transaction.json({locale: locale || "de", source: "/bestellen", ...(consultationId ? { consultationId, preferredDate, preferredTime } : {})})})
    `;
    await transaction`
      insert into subscriptions
        (id,order_id,customer_id,plan_id,plan_name,billing_interval,amount_cents,currency,status)
      values
        (${subscriptionId},${orderId},${customer?.id || null},${plan.id},${plan.name},${billingInterval},${amountCents},'CHF','PENDING_ACTIVATION')
    `;
    await transaction`
      insert into projects
        (id,customer_id,consultation_id,title,service,stage,priority,estimated_value_cents,currency,source,workflow,metadata)
      values
        (${projectId},${customer?.id || null},${consultationId},${`${plan.name} Subscription`},${plan.name},'QUALIFIED','HIGH',${amountCents},'CHF','ONLINE_ORDER','Subscription activation',${transaction.json({orderId,orderNo,billingInterval,email:safeEmail,propertyAddress})})
    `;
    await transaction`
      insert into crm_tasks (id,project_id,title,status)
      values (${crypto.randomUUID()},${projectId},${`Activate ${plan.name} — ${orderNo}`},'OPEN')
    `;
    await transaction`
      insert into crm_notes (id,project_id,customer_id,author_type,body)
      values (${crypto.randomUUID()},${projectId},${customer?.id || null},'SYSTEM',${`Confirmed online order ${orderNo}. ${billingInterval} billing. Property: ${propertyAddress}.`})
    `;
  });

  return { order: { id: orderId, orderNo, planName: plan.name, billingInterval, amountCents, currency: "CHF", email: safeEmail } };
}

export async function getAdminSubscriptionOrders() {
  const rows = await sql`
    select o.order_no as "orderNo",o.name,o.email,o.phone,o.property_address as "propertyAddress",o.plan_name as "planName",
      o.billing_interval as "billingInterval",o.amount_cents as "amountCents",o.currency,o.status,o.created_at as "createdAt",
      s.id as "subscriptionId", s.status as "subscriptionStatus",
      s.starts_on::text as "startsOn", s.ends_on::text as "endsOn",
      balance.period_end::text as "balancePeriodEnd", balance.allowance_minutes as "allowanceMinutes",
      balance.reserved_minutes as "reservedMinutes", balance.used_minutes as "usedMinutes",
      balance.unused_paid_credit_cents as "unusedPaidCreditCents",
      upcoming.date as "upcomingDate", upcoming.time as "upcomingTime", upcoming.status as "upcomingStatus"
    from subscription_orders o
    left join subscriptions s on s.order_id = o.id
    left join lateral (
      select period_end, allowance_minutes, reserved_minutes, used_minutes, unused_paid_credit_cents
      from subscription_balance_records
      where subscription_id = s.id
      order by recorded_at desc, id desc limit 1
    ) balance on true
    left join lateral (
      select date, time, status from appointments
      where consultation_id = o.metadata->>'consultationId'
        and status in ('PENDING', 'CONFIRMED')
        and date >= to_char(now() at time zone 'Europe/Zurich', 'YYYY-MM-DD')
      order by date, time limit 1
    ) upcoming on true
    order by o.created_at desc
  `;
  return rows.map(formatOrder);
}

export async function getCustomerSubscriptionOrders(email) {
  const normalizedEmail = normalizeEmail(email);
  const rows = await sql`
    select o.order_no as "orderNo",o.plan_name as "planName",o.billing_interval as "billingInterval",
      o.amount_cents as "amountCents",o.currency,o.status,o.created_at as "createdAt",s.status as "subscriptionStatus"
    from subscription_orders o
    left join subscriptions s on s.order_id=o.id
    where o.email=${normalizedEmail}
    order by o.created_at desc
  `;
  return rows.map(formatOrder);
}

function formatOrder(order) {
  const availableMinutes = order.allowanceMinutes == null ? null : Math.max(0, order.allowanceMinutes - order.reservedMinutes - order.usedMinutes);
  return {
    ...order,
    availableMinutes,
    amount: new Intl.NumberFormat("de-CH", {style:"currency",currency:order.currency || "CHF"}).format(order.amountCents / 100),
    created: new Intl.DateTimeFormat("de-CH", {day:"2-digit",month:"2-digit",year:"numeric",timeZone:"Europe/Zurich"}).format(order.createdAt),
    statusLabel: String(order.subscriptionStatus || order.status).toLowerCase().split("_").map((part)=>part[0].toUpperCase()+part.slice(1)).join(" ")
  };
}
