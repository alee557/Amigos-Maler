import crypto from "node:crypto";
import { sql } from "@/lib/db";
import { normalizeEmail } from "@/lib/validation";
import { reserveExpressSlot } from "@/lib/expressBookingSlots";

const PASSWORD_ITERATIONS = 210000;
const PASSWORD_KEY_LENGTH = 32;
const PASSWORD_DIGEST = "sha256";

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, PASSWORD_ITERATIONS, PASSWORD_KEY_LENGTH, PASSWORD_DIGEST).toString("hex");

  return { salt, hash };
}

function passwordMatches(password, customer) {
  const { hash } = hashPassword(password, customer.passwordSalt);
  const hashBuffer = Buffer.from(hash, "hex");
  const storedBuffer = Buffer.from(customer.passwordHash, "hex");

  return hashBuffer.length === storedBuffer.length && crypto.timingSafeEqual(hashBuffer, storedBuffer);
}

function registrationCodeHash(email, code) {
  const secret = process.env.CUSTOMER_PORTAL_SESSION_SECRET;
  if (!secret) throw new Error("CUSTOMER_PORTAL_SESSION_SECRET is required.");
  return crypto.createHmac("sha256", secret).update(`${normalizeEmail(email)}:${code}`).digest("hex");
}

function safeHashMatches(actual, expected) {
  const actualBuffer = Buffer.from(actual || "", "hex");
  const expectedBuffer = Buffer.from(expected || "", "hex");
  return actualBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

export function createCustomerVerificationCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export async function createCustomerRegistrationCode(email, code) {
  const normalizedEmail = normalizeEmail(email);
  const [existingCustomer] = await sql`select id from customers where email = ${normalizedEmail}`;
  if (existingCustomer) return { error: "An account with this email already exists." };

  const [current] = await sql`
    select last_sent_at as "lastSentAt"
    from customer_registration_codes
    where email = ${normalizedEmail}
  `;
  if (current?.lastSentAt && Date.now() - new Date(current.lastSentAt).getTime() < 60000) {
    return { error: "Please wait 60 seconds before requesting another code.", rateLimited: true };
  }

  await sql`
    insert into customer_registration_codes (email, code_hash, expires_at, attempts, last_sent_at)
    values (${normalizedEmail}, ${registrationCodeHash(normalizedEmail, code)}, now() + interval '15 minutes', 0, now())
    on conflict (email) do update
    set code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0,
      last_sent_at = now(), updated_at = now()
  `;
  return { ok: true };
}

function formatDate(date) {
  if (!date) return "Not issued";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

function formatScheduledDate(value) {
  if (!value) return null;

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(value);
}

function formatMoney(amountCents, currency) {
  if (!amountCents) return "Pending";

  return new Intl.NumberFormat("de-CH", {
    style: "currency",
    currency
  }).format(amountCents / 100);
}

function readableStatus(status) {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function invoiceNumber(customerId, index) {
  return `INV-${customerId.slice(0, 6).toUpperCase()}-${String(index).padStart(3, "0")}`;
}

export function appointmentReference(appointment) {
  const requestedDate = String(appointment.date || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  const datePart = requestedDate ? requestedDate.slice(1).join("") : null;
  const referenceNumber = (
    Number.parseInt(crypto.createHash("sha256").update(appointment.id).digest("hex").slice(0, 12), 16)
    % 1000000
  ).toString().padStart(6, "0");

  return `AMG-APT-${datePart ? `${datePart}-` : ""}${referenceNumber}`;
}

export async function createCustomerAccount({ name, email, password, verificationCode }) {
  const normalizedEmail = normalizeEmail(email);
  const { salt, hash } = hashPassword(password);
  const customerId = crypto.randomUUID();

  const result = await sql.begin(async (transaction) => {
    const [existingCustomer] = await transaction`select id from customers where email = ${normalizedEmail}`;
    if (existingCustomer) return { error: "An account with this email already exists." };

    const [registration] = await transaction`
      select code_hash as "codeHash", expires_at as "expiresAt", attempts
      from customer_registration_codes
      where email = ${normalizedEmail}
      for update
    `;
    if (!registration) return { error: "Request a verification code first." };
    if (registration.attempts >= 5) return { error: "Too many incorrect attempts. Request a new code." };
    if (new Date(registration.expiresAt).getTime() < Date.now()) return { error: "The verification code has expired. Request a new code." };

    const expectedHash = registrationCodeHash(normalizedEmail, verificationCode);
    if (!safeHashMatches(registration.codeHash, expectedHash)) {
      await transaction`
        update customer_registration_codes
        set attempts = attempts + 1, updated_at = now()
        where email = ${normalizedEmail}
      `;
      return { error: "The verification code is not correct." };
    }

    const [createdCustomer] = await transaction`
      insert into customers (id, name, email, password_salt, password_hash, email_verified_at)
      values (${customerId}, ${name.trim()}, ${normalizedEmail}, ${salt}, ${hash}, now())
      returning id, name, email
    `;

    await transaction`
      update consultations
      set customer_id = ${createdCustomer.id}, updated_at = now()
      where email = ${normalizedEmail} and customer_id is null and not (coalesce(metadata, '{}'::jsonb) ? 'publicRequest')
    `;

    await transaction`
      update appointments
      set customer_id = ${createdCustomer.id}, updated_at = now()
      where customer_id is null
      and consultation_id in (
        select id from consultations where customer_id = ${createdCustomer.id}
      )
    `;

    await transaction`
      update projects
      set customer_id = ${createdCustomer.id}, updated_at = now()
      where customer_id is null
      and consultation_id in (
        select id from consultations where customer_id = ${createdCustomer.id}
      )
    `;

    await transaction`update subscription_orders set customer_id=${createdCustomer.id},updated_at=now() where lower(email)=${normalizedEmail} and customer_id is null`;
    await transaction`update subscriptions set customer_id=${createdCustomer.id},updated_at=now() where customer_id is null and order_id in (select id from subscription_orders where customer_id=${createdCustomer.id})`;

    await transaction`delete from customer_registration_codes where email = ${normalizedEmail}`;

    return { customer: createdCustomer };
  });

  if (result.error) return result;
  return { customer: publicCustomer(result.customer) };
}

export async function authenticateCustomer(email, password) {
  const normalizedEmail = normalizeEmail(email);
  const [customer] = await sql`
    select id, name, email, password_hash as "passwordHash", password_salt as "passwordSalt"
    from customers
    where email = ${normalizedEmail} and email_verified_at is not null
  `;

  if (!customer || !passwordMatches(password, customer)) return null;

  return publicCustomer(customer);
}

export async function createConsultationRequest({ customerEmail, name, email, phone, projectType, message, attachment, workDay, workEnd, execution, consultationDay, consultationTime, appointmentTitle, crmService, enquiryOnly = false, metadata = {} }) {
  const submittedEmail = normalizeEmail(email);
  const sessionEmail = normalizeEmail(customerEmail);
  const [customer] = await sql`
    select id from customers
    where email = ${sessionEmail}
    limit 1
  `;
  const consultationId = crypto.randomUUID();
  const appointmentId = crypto.randomUUID();
  const projectId = crypto.randomUUID();

  const [consultation] = await sql.begin(async (transaction) => {
    if (workDay) {
      const days = await transaction`select availability from execution_capacity where work_day between ${workDay}::date and ${workEnd || workDay}::date order by work_day for share`;
      const requiredDays = 1 + (Date.parse(workEnd || workDay) - Date.parse(workDay)) / 86400000;
      if (days.length !== requiredDays || days.some(day=>day.availability === "unavailable")) throw Object.assign(new Error("Date unavailable"), { code: "WORK_DAY_UNAVAILABLE" });
    }
    const [createdConsultation] = await transaction`
      insert into consultations (id, customer_id, name, email, phone, project_type, message, metadata)
      values (${consultationId}, ${customer?.id || null}, ${name.trim()}, ${submittedEmail}, ${phone || null}, ${projectType}, ${message.trim()}, ${transaction.json(metadata)})
      returning id, status
    `;

    if (attachment) {
      await transaction`
        insert into property_listing_attachments (consultation_id, media_type, content)
        values (${createdConsultation.id}, ${attachment.type}, ${attachment.bytes})
      `;
    }
    const skipAppointment = enquiryOnly || ["Property listing", "Property enquiry", "Partner application", "Visualizer enquiry"].includes(projectType);
    const requestedDate = execution ? workDay : consultationDay;
    const requestedTime = execution ? "Pending" : consultationTime;
    const serviceName = crmService || projectType;
    const [createdAppointment] = skipAppointment ? [] : await transaction`
      insert into appointments (id, customer_id, consultation_id, title, date, time, status)
      values (${appointmentId}, ${customer?.id || null}, ${createdConsultation.id}, ${appointmentTitle || `${execution ? "Execution request" : "Consultation"}: ${serviceName}`}, ${requestedDate || "To be scheduled"}, ${requestedTime || "Pending"}, ${"PENDING"})
      returning id
    `;

    if (metadata.bookingPackage === "express-service") {
      await reserveExpressSlot(transaction, { day: consultationDay, time: consultationTime, appointmentId });
    }

    await transaction`
      insert into projects (id, customer_id, consultation_id, title, service, stage, metadata)
      values (${projectId}, ${customer?.id || null}, ${createdConsultation.id}, ${`${serviceName} Request`}, ${serviceName}, ${"NEW_LEAD"}, ${transaction.json(metadata)})
    `;

    await transaction`insert into crm_tasks (id,project_id,title,status) values (${crypto.randomUUID()},${projectId},${"Review " + serviceName},'OPEN')`;
    return [{ ...createdConsultation, appointment: createdAppointment }];
  });

  return {
    consultation: {
      id: consultation.id,
      status: readableStatus(consultation.status),
      appointmentId: consultation.appointment?.id
    }
  };
}

export async function getCustomerPortalData(email) {
  const normalizedEmail = normalizeEmail(email);
  const [customer] = await sql`
    select id, name, email
    from customers
    where email = ${normalizedEmail}
  `;

  if (!customer) return null;

  const customerAppointments = await sql`
    select id, title, date, time, status, scheduled_at as "scheduledAt"
    from appointments
    where customer_id = ${customer.id}
    order by created_at desc
  `;
  const looseAppointments = await sql`
    select appointments.id, appointments.title, appointments.date, appointments.time, appointments.status,
      appointments.scheduled_at as "scheduledAt"
    from appointments
    join consultations on consultations.id = appointments.consultation_id
    where consultations.email = ${normalizedEmail}
    and appointments.customer_id is null and not (coalesce(consultations.metadata, '{}'::jsonb) ? 'publicRequest')
    order by appointments.created_at desc
  `;
  const consultations = await sql`
    select id, project_type as "projectType", status
    from consultations
    where customer_id = ${customer.id}
    or (email = ${normalizedEmail} and customer_id is null and not (coalesce(metadata, '{}'::jsonb) ? 'publicRequest'))
    order by created_at desc
  `;
  const customerInvoices = await sql`
    select id, customer_id as "customerId", invoice_no as "invoiceNo", service, amount_cents as "amountCents",
      currency, status, due_date as "dueDate", issued_at as "issuedAt", created_at as "createdAt"
    from invoices
    where customer_id = ${customer.id}
    order by created_at desc
  `;
  const customerOrders = await sql`
    select o.order_no as "orderNo",o.plan_name as "planName",o.billing_interval as "billingInterval",o.amount_cents as "amountCents",
      o.currency,o.status,o.created_at as "createdAt",s.status as "subscriptionStatus", balance.record as balance
    from subscription_orders o left join subscriptions s on s.order_id=o.id
    left join lateral (
      select jsonb_build_object(
        'periodStart', b.period_start, 'periodEnd', b.period_end,
        'allowanceMinutes', b.allowance_minutes, 'reservedMinutes', b.reserved_minutes,
        'usedMinutes', b.used_minutes, 'availableMinutes', b.allowance_minutes - b.reserved_minutes - b.used_minutes,
        'unusedPaidCreditCents', b.unused_paid_credit_cents, 'reportReference', b.report_reference
      ) as record
      from subscription_balance_records b
      where b.subscription_id = s.id and (now() at time zone 'Europe/Zurich')::date between b.period_start and b.period_end
      order by b.id desc limit 1
    ) balance on true
    where o.customer_id=${customer.id} or lower(o.email)=${normalizedEmail}
    order by o.created_at desc
  `;

  const attachedAppointments = customerAppointments.map(formatAppointment);
  const pendingLooseAppointments = looseAppointments.map(formatAppointment);
  const appointments = [...attachedAppointments, ...pendingLooseAppointments];
  const invoices = customerInvoices.map(formatInvoice);
  const openInvoices = customerInvoices.filter((invoice) => invoice.status !== "PAID");
  const upcomingAppointments = appointments.filter((appointment) => appointment.status !== "Completed");
  const activeProjects = consultations.filter(
    (consultation) => !["COMPLETED", "CANCELLED"].includes(consultation.status)
  );
  const orders = customerOrders.map((order)=>({
    ...order,
    amount: new Intl.NumberFormat("de-CH",{style:"currency",currency:order.currency || "CHF"}).format(order.amountCents/100),
    statusLabel: readableStatus(order.subscriptionStatus || order.status)
  }));

  return {
    customerProfile: {
      name: customer.name,
      email: customer.email,
      property: activeProjects[0]?.projectType || "New Project Consultation",
      accountId: `AMG-${customer.id.slice(0, 8).toUpperCase()}`,
      nextAppointment: upcomingAppointments[0]?.date || "Not scheduled"
    },
    portalStats: [
      { icon: "invoice", label: "Open Invoices", value: String(openInvoices.length), detail: openInvoices.length ? "Action may be needed" : "Nothing due" },
      { icon: "calendar", label: "Upcoming Visits", value: String(upcomingAppointments.length), detail: upcomingAppointments[0]?.date || "No appointment set" },
      { icon: "project", label: "Active Projects", value: String(activeProjects.length), detail: activeProjects.length ? "Consultation phase" : "No active project" },
      { icon: "subscription", label: "Subscriptions", value: String(orders.length), detail: orders[0]?.statusLabel || "No active subscription" },
      { icon: "documents", label: "Documents", value: String(invoices.length), detail: "Invoices and project records" }
    ],
    invoices,
    appointments,
    orders
  };
}

export async function getCustomerInvoiceForPayment({ email, invoiceNo }) {
  const normalizedEmail = normalizeEmail(email);
  const [invoice] = await sql`
    select invoices.invoice_no as "invoiceNo", invoices.service, invoices.amount_cents as "amountCents",
      invoices.currency, invoices.status
    from invoices
    join customers on customers.id = invoices.customer_id
    where customers.email = ${normalizedEmail}
    and invoices.invoice_no = ${invoiceNo}
    and invoices.status in ('PLANNED', 'DUE')
    and invoices.amount_cents > 0
  `;

  return invoice || null;
}

function formatAppointment(appointment) {
  const scheduledDate = formatScheduledDate(appointment.scheduledAt);
  const scheduledTime = appointment.scheduledAt
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit"
      }).format(appointment.scheduledAt)
    : null;

  return {
    id: appointment.id,
    reference: appointmentReference(appointment),
    title: appointment.title,
    date: scheduledDate || appointment.date,
    time: scheduledTime || appointment.time,
    scheduledAt: appointment.scheduledAt,
    notice: scheduledDate ? `Your appointment is scheduled for ${scheduledDate}${scheduledTime ? ` at ${scheduledTime}` : ""}.` : "",
    status: readableStatus(appointment.status)
  };
}

function formatInvoice(invoice) {
  return {
    id: invoice.invoiceNo || invoiceNumber(invoice.customerId, 1),
    service: invoice.service,
    date: formatDate(invoice.issuedAt || invoice.dueDate || invoice.createdAt),
    amount: formatMoney(invoice.amountCents, invoice.currency),
    status: readableStatus(invoice.status),
    canPay: invoice.amountCents > 0 && ["PLANNED", "DUE"].includes(invoice.status)
  };
}

function publicCustomer(customer) {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email
  };
}
