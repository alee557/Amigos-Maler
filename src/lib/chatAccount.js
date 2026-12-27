import { sql } from "@/lib/db";
import { normalizeEmail } from "@/lib/validation";

const UUID = /\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/i;
const SHORT_REFERENCE = /\bAMG-APT-(?:\d{8}-)?\d{6}\b/i;
const EMAIL = /[\w.!#$%&'*+/=?^_`{|}~-]+@[\w.-]+\.[a-z]{2,}/i;
const APPOINTMENT = /appointment|booking|termin|buchung|\bcita\b|reserva|visita/i;
const SUBSCRIPTION = /subscription|\babo\b|abonnement|vertragslaufzeit|membership|suscripci[oó]n|contrato|my plan/i;
const PERSONAL = /\b(my|mine|status|confirmed|cancelled|canceled|expires?|expiry|expiration|renew(?:al|s)?|ends?|active|when|mein\w*|best[aä]tig\w*|wann|ablauf\w*|l[aä]uft|verl[aä]nger\w*|aktiv\w*|mi|mis|confirmad\w*|vence|caduca|cu[aá]ndo|mera|meri|kab|khatam)\b/i;
const zurich = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});

export function getAccountIntent(message) {
  const reference = message.match(UUID)?.[0]?.toLowerCase();
  const shortReference = SHORT_REFERENCE.test(message);
  const email = message.match(EMAIL)?.[0];
  const standaloneEmail = email && message.trim() === email;
  const appointment = Boolean(reference || shortReference || standaloneEmail || APPOINTMENT.test(message));
  const subscription = SUBSCRIPTION.test(message);
  const generalPlanQuestion = /\b(do you offer|do you (have|provide)|what plans|which plans|available plans|welche abos|bieten sie|qu[eé] planes)\b/i.test(message);
  const asksAboutOwnAccount = PERSONAL.test(message) || /\bdo i have\b|\bhabe ich\b|\btengo\b/i.test(message);
  if (reference || shortReference || standaloneEmail || (appointment || subscription) && asksAboutOwnAccount && !generalPlanQuestion) {
    return { appointment, subscription, reference, email, shortReference };
  }
  return null;
}

function appointmentDetails({ status, scheduledAt, requestedDate, requestedTime }) {
  return {
    status,
    scheduledZurich: scheduledAt ? zurich.format(scheduledAt) : null,
    requestedDate: /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : null,
    requestedTime: /^\d{2}:\d{2}$/.test(requestedTime) ? requestedTime : null
  };
}

export async function getAccountContext(intent, signedInEmail) {
  if (!signedInEmail) {
    if (!intent.appointment) return { access: "subscription_sign_in_required" };
    if (!intent.reference || !intent.email) return { access: "guest_reference_and_email_required" };

    const [row] = await sql`
      select a.status, a.scheduled_at as "scheduledAt", a.date as "requestedDate", a.time as "requestedTime"
      from appointments a join consultations c on c.id = a.consultation_id
      where c.id = ${intent.reference} and lower(c.email) = ${normalizeEmail(intent.email)}
        and a.customer_id is null and c.customer_id is null
    `;
    return row ? { access: "guest_verified", appointments: [appointmentDetails(row)] } : { access: "guest_no_match" };
  }

  const [customer] = await sql`select id from customers where email = ${normalizeEmail(signedInEmail)}`;
  if (!customer) return { access: "subscription_sign_in_required" };

  const [appointments, subscriptions] = await Promise.all([
    intent.appointment ? sql`
      select status, scheduled_at as "scheduledAt", date as "requestedDate", time as "requestedTime"
      from appointments
      where customer_id = ${customer.id}
        and (${intent.reference || null}::text is null or consultation_id = ${intent.reference || null})
      order by case when status in ('PENDING', 'CONFIRMED') then 0 else 1 end,
        scheduled_at asc nulls last, created_at desc
      limit 6
    ` : null,
    intent.subscription ? sql`
      select s.plan_id as "planId", s.status, s.billing_interval as "billingInterval",
        s.starts_on::text as "startsOn", s.ends_on::text as "endsOn",
        balance.period_end::text as "currentAllowancePeriodEnds"
      from subscriptions s
      left join lateral (
        select b.period_end from subscription_balance_records b
        where b.subscription_id = s.id
          and (now() at time zone 'Europe/Zurich')::date between b.period_start and b.period_end
        order by b.period_start desc, b.id desc limit 1
      ) balance on true
      where s.customer_id = ${customer.id}
      order by case when s.status = 'ACTIVE' then 0 else 1 end, s.created_at desc limit 6
    ` : null
  ]);

  return { access: "signed_in", appointments: appointments?.map(appointmentDetails), subscriptions };
}

export function redactLookupInput(message) {
  return message.replace(UUID, "[reference removed]").replace(SHORT_REFERENCE, "[reference removed]").replace(EMAIL, "[email removed]");
}
