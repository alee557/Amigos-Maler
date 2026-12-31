import { normalizeQuoteTravel } from "@/lib/offerCalculator/measuredQuote";
import crypto from "node:crypto";
import { sql } from "@/lib/db";
import { sendWhatsAppAppointmentMessage } from "@/lib/integrations";
import { normalizeEmail } from "@/lib/validation";
import { reserveExpressSlot } from "@/lib/expressBookingSlots";
import { parseSwissDateTimeInput } from "@/lib/workDates";

const swissScheduleDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit"
});
const swissScheduleTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Zurich", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});

const PASSWORD_ITERATIONS = 210000;
const PASSWORD_KEY_LENGTH = 32;
const PASSWORD_DIGEST = "sha256";

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, PASSWORD_ITERATIONS, PASSWORD_KEY_LENGTH, PASSWORD_DIGEST).toString("hex");

  return { salt, hash };
}

function passwordMatches(password, admin) {
  const { hash } = hashPassword(password, admin.passwordSalt);
  const hashBuffer = Buffer.from(hash, "hex");
  const storedBuffer = Buffer.from(admin.passwordHash, "hex");

  return hashBuffer.length === storedBuffer.length && crypto.timingSafeEqual(hashBuffer, storedBuffer);
}

function readableStatus(status) {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(value) {
  if (!value) return "Not set";

  return new Intl.DateTimeFormat("de-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Zurich"
  }).format(value);
}

function formatScheduledDateTime(value) {
  if (!value) return "Not scheduled";

  return new Intl.DateTimeFormat("de-CH", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Europe/Zurich",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(value);
}

function formatRequestedDate(value) {
  if (!value || value === "To be scheduled") return value || "Not scheduled";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  return new Intl.DateTimeFormat("de-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Zurich"
  }).format(new Date(`${value}T12:00:00Z`));
}

function formatEstimateRange(project) {
  const measured = normalizeQuoteTravel(project.metadata?.measuredQuote);
  if (measured?.status === "AWAITING_TRAVEL") return "Anfahrt noch zu vereinbaren";
  if (measured?.status === "MANUAL_REVIEW") return "Individuelle Prüfung";
  if (measured?.grossCents != null) {
    return new Intl.NumberFormat("de-CH", { style: "currency", currency: "CHF" }).format(measured.grossCents / 100);
  }
  const min = Number(project.estimatedMinCents || 0);
  const max = Number(project.estimatedMaxCents || project.estimatedValueCents || 0);

  if (!min && !max) return "Not estimated";

  const formatter = new Intl.NumberFormat("de-CH");

  if (!min || min === max) return `${project.currency || "CHF"} ${formatter.format(Math.round(max / 100))}.–`;

  return `${project.currency || "CHF"} ${formatter.format(Math.round(min / 100))}.– – ${formatter.format(Math.round(max / 100))}.–`;
}

export async function authenticateAdmin(email, password) {
  const normalizedEmail = normalizeEmail(email);
  const bootstrapEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  const bootstrapPassword = process.env.ADMIN_PASSWORD || "";

  try {
    const [admin] = await sql`
      select id, name, email, password_hash as "passwordHash", password_salt as "passwordSalt"
      from admins
      where email = ${normalizedEmail}
    `;

    if (admin) {
      return passwordMatches(password, admin) ? publicAdmin(admin) : null;
    }

    return bootstrapAdmin(normalizedEmail, password);
  } catch (dbErr) {
    if (bootstrapEmail && bootstrapPassword && normalizedEmail === bootstrapEmail && password === bootstrapPassword) {
      return { id: "admin-bootstrap", name: "Amigos Admin", email: bootstrapEmail };
    }
    return null;
  }
}

async function bootstrapAdmin(email, password) {
  const bootstrapEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  const bootstrapPassword = process.env.ADMIN_PASSWORD || "";

  if (!bootstrapEmail || !bootstrapPassword || email !== bootstrapEmail || password !== bootstrapPassword) {
    return null;
  }

  const { salt, hash } = hashPassword(password);
  const [admin] = await sql`
    insert into admins (id, name, email, password_salt, password_hash)
    values (${crypto.randomUUID()}, ${"Amigos Admin"}, ${email}, ${salt}, ${hash})
    on conflict (email) do nothing
    returning id, name, email
  `;

  if (admin) return publicAdmin(admin);

  const [existingAdmin] = await sql`
    select id, name, email, password_hash as "passwordHash", password_salt as "passwordSalt"
    from admins
    where email = ${email}
  `;

  return existingAdmin && passwordMatches(password, existingAdmin) ? publicAdmin(existingAdmin) : null;
}

export async function getAdminDashboardData() {
  const [stats] = await sql`
    select
      (select count(*)::int from (
        select lower(trim(email)) as email from customers
        union select lower(trim(email)) from consultations
        union select lower(trim(email)) from subscription_orders
      ) known_customers where email <> '') as customers,
      (select count(*)::int from consultations where status in ('PENDING', 'REVIEWING')) as open_enquiries,
      (select count(*)::int from appointments where status in ('PENDING', 'CONFIRMED')) as active_appointments,
      (select count(*)::int from invoices where status in ('PLANNED', 'DUE')) as open_invoices,
      (select count(*)::int from projects where stage not in ('COMPLETED', 'LOST')) as active_projects,
      (select count(*)::int from chat_conversations where status = 'OPEN') as open_chats
  `;
  const latestEnquiries = await getAdminEnquiries({ limit: 5 });
  const latestAppointments = await getAdminAppointments({ limit: 5 });

  return {
    stats: [
      { label: "Customers", value: String(stats.customers), detail: "Customer records, with or without portal access" },
      { label: "Open Enquiries", value: String(stats.open_enquiries), detail: "Pending or in review" },
      { label: "Active Appointments", value: String(stats.active_appointments), detail: "Pending or confirmed" },
      { label: "Open Invoices", value: String(stats.open_invoices), detail: "Planned or due" },
      { label: "Active Projects", value: String(stats.active_projects), detail: "CRM pipeline" },
      { label: "Live Chats", value: String(stats.open_chats), detail: "Open website conversations" }
    ],
    latestEnquiries,
    latestAppointments
  };
}

export async function getAdminCustomers() {
  const customers = await sql`
    with known as (
      select lower(trim(email)) as email, name, created_at, true as registered from customers
      union all
      select lower(trim(email)), name, created_at, false from consultations
      union all
      select lower(trim(email)), name, created_at, false from subscription_orders
    ), customer_records as (
      select distinct on (email) email, name, created_at, registered
      from known where email <> ''
      order by email, registered desc, created_at desc
    )
    select customer_records.email as id, customer_records.name, customer_records.email,
      customer_records.created_at as "createdAt", customer_records.registered,
      (select count(*)::int from consultations where lower(trim(consultations.email)) = customer_records.email) as enquiries,
      (select count(*)::int from appointments
        left join consultations on consultations.id = appointments.consultation_id
        left join customers on customers.id = appointments.customer_id
        where lower(trim(coalesce(consultations.email, customers.email, ''))) = customer_records.email) as appointments,
      (select count(*)::int from invoices
        join customers on customers.id = invoices.customer_id
        where lower(trim(customers.email)) = customer_records.email) as invoices
    from customer_records
    order by customer_records.created_at desc
  `;

  return customers.map((customer) => ({
    ...customer,
    joined: formatDate(customer.createdAt)
  }));
}

export async function getAdminCustomerProfile(email) {
  const key = normalizeEmail(email);
  if (!key) return null;
  const [customers, enquiries, appointments, projects, orders] = await Promise.all([
    getAdminCustomers(),
    sql`select id, project_type as "label", status, created_at as "createdAt" from consultations where lower(trim(email)) = ${key} order by created_at desc`,
    sql`select a.id, a.title as label, a.status, a.date, a.time, a.created_at as "createdAt"
      from appointments a left join consultations c on c.id = a.consultation_id left join customers u on u.id = a.customer_id
      where lower(trim(coalesce(c.email, u.email, ''))) = ${key} order by a.created_at desc`,
    sql`select p.id, p.title as label, p.stage as status, p.created_at as "createdAt"
      from projects p left join consultations c on c.id = p.consultation_id left join customers u on u.id = p.customer_id
      where lower(trim(coalesce(c.email, u.email, p.metadata->>'email', ''))) = ${key} order by p.created_at desc`,
    sql`select order_no as id, plan_name as label, status, created_at as "createdAt"
      from subscription_orders where lower(trim(email)) = ${key} order by created_at desc`
  ]);
  const customer = customers.find((entry) => entry.email === key);
  if (!customer) return null;
  return {
    customer,
    enquiries: enquiries.map((row) => ({ ...row, created: formatDate(row.createdAt), statusLabel: readableStatus(row.status) })),
    appointments: appointments.map((row) => ({ ...row, created: formatDate(row.createdAt), statusLabel: readableStatus(row.status) })),
    projects: projects.map((row) => ({ ...row, created: formatDate(row.createdAt), statusLabel: readableStatus(row.status) })),
    orders: orders.map((row) => ({ ...row, created: formatDate(row.createdAt), statusLabel: readableStatus(row.status) }))
  };
}

export async function getAdminInvoices() {
  const invoices = await sql`
    select invoices.id, invoices.invoice_no as "invoiceNo", invoices.service,
      invoices.amount_cents as "amountCents", invoices.currency, invoices.status,
      invoices.due_date as "dueDate", invoices.issued_at as "issuedAt",
      customers.name as "customerName", customers.email as "customerEmail"
    from invoices
    join customers on customers.id = invoices.customer_id
    order by invoices.created_at desc
  `;

  return invoices.map((invoice) => ({
    ...invoice,
    amount: new Intl.NumberFormat("de-CH", {
      style: "currency",
      currency: invoice.currency || "CHF"
    }).format(invoice.amountCents / 100),
    statusLabel: readableStatus(invoice.status),
    due: formatDate(invoice.dueDate),
    issued: formatDate(invoice.issuedAt)
  }));
}

export async function getAdminEnquiries({ limit } = {}) {
  const rows = limit
    ? await sql`
      select consultations.id, consultations.name, consultations.email, consultations.project_type as "projectType",
        consultations.message, consultations.status, consultations.created_at as "createdAt",
        appointments.date as "requestedDate", appointments.time as "requestedTime",
        consultations.metadata, (select jsonb_build_object('title',pub.title,'location',pub.location,'details',pub.details,'region',pub.region,'offer',pub.offer,'price',pub.price,'published',pub.published,'hasPhoto',pub.photo_webp is not null,'extra',pub.extra) from property_publications pub where pub.consultation_id=consultations.id) as publication,
        exists(select 1 from property_listing_attachments where consultation_id = consultations.id) as "hasAttachment",
        customers.name as "customerName"
      from consultations
      left join customers on customers.id = consultations.customer_id
      left join lateral (
        select date, time from appointments
        where appointments.consultation_id = consultations.id
        order by appointments.created_at desc limit 1
      ) appointments on true
      order by consultations.created_at desc
      limit ${limit}
    `
    : await sql`
      select consultations.id, consultations.name, consultations.email, consultations.project_type as "projectType",
        consultations.message, consultations.status, consultations.created_at as "createdAt",
        appointments.date as "requestedDate", appointments.time as "requestedTime",
        consultations.metadata, (select jsonb_build_object('title',pub.title,'location',pub.location,'details',pub.details,'region',pub.region,'offer',pub.offer,'price',pub.price,'published',pub.published,'hasPhoto',pub.photo_webp is not null,'extra',pub.extra) from property_publications pub where pub.consultation_id=consultations.id) as publication,
        exists(select 1 from property_listing_attachments where consultation_id = consultations.id) as "hasAttachment",
        customers.name as "customerName"
      from consultations
      left join customers on customers.id = consultations.customer_id
      left join lateral (
        select date, time from appointments
        where appointments.consultation_id = consultations.id
        order by appointments.created_at desc limit 1
      ) appointments on true
      order by consultations.created_at desc
    `;

  return rows.map((row) => ({
    ...row,
    statusLabel: readableStatus(row.status),
    created: formatDate(row.createdAt)
  }));
}

export async function getAdminAppointments({ limit } = {}) {
  const rows = limit
    ? await sql`
      select appointments.id, appointments.title, appointments.date, appointments.time, appointments.status,
        appointments.scheduled_at as "scheduledAt",
        appointments.created_at as "createdAt", consultations.project_type as "projectType",
        coalesce(customers.name, consultations.name) as "customerName",
        coalesce(customers.email, consultations.email) as email
      from appointments
      left join customers on customers.id = appointments.customer_id
      left join consultations on consultations.id = appointments.consultation_id
      order by appointments.created_at desc
      limit ${limit}
    `
    : await sql`
      select appointments.id, appointments.title, appointments.date, appointments.time, appointments.status,
        appointments.scheduled_at as "scheduledAt",
        appointments.created_at as "createdAt", consultations.project_type as "projectType",
        coalesce(customers.name, consultations.name) as "customerName",
        coalesce(customers.email, consultations.email) as email
      from appointments
      left join customers on customers.id = appointments.customer_id
      left join consultations on consultations.id = appointments.consultation_id
      order by appointments.created_at desc
    `;

  return rows.map((row) => ({
    ...row,
    statusLabel: readableStatus(row.status),
    created: formatDate(row.createdAt),
    scheduled: row.scheduledAt ? formatScheduledDateTime(row.scheduledAt) : formatRequestedDate(row.date)
  }));
}

export async function getAdminCrmData() {
  const projects = await sql`
    select projects.id, projects.title, projects.service, projects.stage, projects.priority,
      projects.estimated_value_cents as "estimatedValueCents", projects.currency,
      projects.estimated_min_cents as "estimatedMinCents", projects.estimated_max_cents as "estimatedMaxCents",
      projects.source, projects.workflow,
      projects.created_at as "createdAt",
      coalesce(customers.name, consultations.name) as "customerName",
      coalesce(customers.email, consultations.email) as email,
      consultations.message, consultations.metadata,
      appointments.date as "requestedDate", appointments.time as "requestedTime",
      coalesce(photo_counts.photos, 0)::int as "photoCount",
      coalesce(photo_counts.files, '[]'::jsonb) as "calculatorPhotos"
    from projects
    left join customers on customers.id = projects.customer_id
    left join consultations on consultations.id = projects.consultation_id
    left join lateral (
      select date, time from appointments
      where appointments.consultation_id = consultations.id
      order by appointments.created_at desc limit 1
    ) appointments on true
    left join lateral (
      select id from offer_calculator_sessions
      where offer_calculator_sessions.project_id = projects.id
      order by offer_calculator_sessions.created_at desc limit 1
    ) offer_calculator_sessions on true
    left join (
      select session_id, count(*)::int as photos,
        jsonb_agg(jsonb_build_object('id', id, 'name', file_name) order by created_at) as files
      from offer_calculator_photos
      group by session_id
    ) photo_counts on photo_counts.session_id = offer_calculator_sessions.id
    order by projects.created_at desc
  `;
  const tasks = await sql`
    select crm_tasks.id, crm_tasks.title, crm_tasks.status, crm_tasks.due_date as "dueDate",
      projects.title as "projectTitle"
    from crm_tasks
    left join projects on projects.id = crm_tasks.project_id
    order by crm_tasks.created_at desc
    limit 12
  `;
  const notes = await sql`
    select crm_notes.id, crm_notes.body, crm_notes.created_at as "createdAt",
      projects.title as "projectTitle"
    from crm_notes
    left join projects on projects.id = crm_notes.project_id
    order by crm_notes.created_at desc
    limit 12
  `;

  return {
    projects: projects.map((project) => ({
      ...project,
      stageLabel: readableStatus(project.stage),
      estimateRange: formatEstimateRange(project),
      created: formatDate(project.createdAt)
    })),
    tasks: tasks.map((task) => ({
      ...task,
      statusLabel: readableStatus(task.status),
      due: task.dueDate ? formatDate(task.dueDate) : "No due date"
    })),
    notes: notes.map((note) => ({
      ...note,
      created: formatDate(note.createdAt)
    }))
  };
}

export async function scheduleAppointment({ id, scheduledAt }) {
  const date = typeof scheduledAt === "string" && /(?:Z|[+-]\d{2}:\d{2})$/.test(scheduledAt)
    ? new Date(scheduledAt)
    : parseSwissDateTimeInput(scheduledAt);

  if (!date || Number.isNaN(date.getTime())) {
    return { error: "Select a valid appointment date and time." };
  }

  let appointment;
  try {
    appointment = await sql.begin(async (transaction) => {
      const [existing] = await transaction`
        select c.metadata ->> 'bookingPackage' as package
        from appointments a left join consultations c on c.id = a.consultation_id
        where a.id = ${id} for update of a
      `;
      if (!existing) return null;
      if (existing.package === "express-service") {
        await reserveExpressSlot(transaction, {
          day: swissScheduleDate.format(date), time: swissScheduleTime.format(date), appointmentId: id, confirm: true
        });
      }
      const [updated] = await transaction`
        update appointments
        set scheduled_at = ${date}, date = ${swissScheduleDate.format(date)}, time = ${swissScheduleTime.format(date)},
          status = 'CONFIRMED', updated_at = now()
        where id = ${id}
        returning id, title, scheduled_at as "scheduledAt", status
      `;
      return updated;
    });
  } catch (error) {
    if (error.code === "EXPRESS_SLOT_UNAVAILABLE") {
      return { error: "Choose an available Express slot at 08:00 or 13:00 Swiss time on a published day." };
    }
    throw error;
  }

  if (!appointment) return { error: "Appointment not found." };

  const [recipient] = await sql`
    select coalesce(customers.name, consultations.name) as name, consultations.phone
    from appointments
    left join customers on customers.id = appointments.customer_id
    left join consultations on consultations.id = appointments.consultation_id
    where appointments.id = ${id}
  `;

  const scheduledText = formatScheduledDateTime(appointment.scheduledAt);
  const whatsapp = await sendWhatsAppAppointmentMessage({
    phone: recipient?.phone,
    customerName: recipient?.name || "Customer",
    scheduledText
  });

  return { appointment, whatsapp };
}

export async function updateConsultationStatus(id, status) {
  const allowed = ["PENDING", "REVIEWING", "SCHEDULED", "COMPLETED", "CANCELLED", "APPROVED", "DECLINED"];

  if (!allowed.includes(status)) return { error: "Invalid enquiry status." };

  const [consultation] = await sql`
    update consultations
    set status = ${status}, updated_at = now()
    where id = ${id} and (
      (project_type = 'Partner application' and ${status} in ('PENDING','REVIEWING','APPROVED','DECLINED'))
      or (project_type <> 'Partner application' and ${status} not in ('APPROVED','DECLINED'))
    )
    returning id, status
  `;

  return consultation ? { consultation } : { error: "Enquiry not found." };
}

export async function updateAppointmentStatus(id, status) {
  const allowed = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

  if (!allowed.includes(status)) return { error: "Invalid appointment status." };

  return sql.begin(async (transaction) => {
    const [existing] = await transaction`
      select a.status, c.metadata ->> 'bookingPackage' as package
      from appointments a left join consultations c on c.id = a.consultation_id
      where a.id = ${id} for update of a
    `;
    if (!existing) return { error: "Appointment not found." };
    const express = existing.package === "express-service";
    if (express && status === "CONFIRMED" && existing.status !== "CONFIRMED") {
      return { error: "Use Schedule to confirm an available Express slot." };
    }
    if (express && status === "COMPLETED" && !["CONFIRMED", "COMPLETED"].includes(existing.status)) {
      return { error: "Confirm the Express appointment before marking it completed." };
    }
    if (express && status === "PENDING" && existing.status !== "PENDING") {
      return { error: "Use Schedule to reschedule the Express appointment." };
    }
    const [appointment] = await transaction`
      update appointments set status = ${status}, updated_at = now()
      where id = ${id} returning id, status
    `;
    if (express && status === "CANCELLED") await transaction`delete from express_booking_slots where appointment_id = ${id}`;
    return { appointment };
  });
}

function publicAdmin(admin) {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email
  };
}
