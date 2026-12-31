import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import AdminStatusSelect from "@/components/admin/AdminStatusSelect";
import AdminRequestSummary from "@/components/admin/AdminRequestSummary";
import { getAdminDashboardData } from "@/lib/adminStore";
import { getCurrentAdmin } from "@/lib/currentAdmin";
import styles from "@/components/admin/Admin.module.css";

export const metadata = { title: "Admin Dashboard | Amigos Maler", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const statMeta = {
  Customers: { href: "/admin/users", tone: "navy", label: "Customer records" },
  "Open Enquiries": { href: "/admin/enquiries", tone: "coral", label: "Needs review" },
  "Active Appointments": { href: "/admin/appointments", tone: "gold", label: "Scheduling queue" },
  "Open Invoices": { href: "/admin/invoices", tone: "violet", label: "Payment follow-up" },
  "Active Projects": { href: "/admin/crm", tone: "blue", label: "Live pipeline" },
  "Live Chats": { href: "/admin/chat", tone: "green", label: "Customer conversations" }
};

const quickActions = [
  { href: "/admin/appointments", title: "Plan appointments", detail: "Confirm dates and assign visit times", icon: "calendar" },
  { href: "/admin/enquiries", title: "Review enquiries", detail: "Open new requests and customer details", icon: "inbox" },
  { href: "/admin/orders", title: "Check subscriptions", detail: "Review Home Care orders and activation", icon: "orders" },
  { href: "/admin/crm", title: "Open CRM pipeline", detail: "Track leads, estimates and active work", icon: "pipeline" }
];

function DashboardIcon({ name }) {
  const paths = {
    calendar: <><path d="M7 3v3M17 3v3M4 9h16" /><rect x="4" y="5" width="16" height="16" rx="3" /><path d="M8 13h3M8 17h7" /></>,
    inbox: <><path d="M4 5h16v13H4z" /><path d="m4 13 4-3h8l4 3M9 6h6" /></>,
    orders: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
    pipeline: <><circle cx="6" cy="6" r="2" /><circle cx="18" cy="12" r="2" /><circle cx="6" cy="18" r="2" /><path d="M8 6h3a3 3 0 0 1 3 3 3 3 0 0 0 3 3h3M8 18h3a3 3 0 0 0 3-3 3 3 0 0 1 3-3" /></>
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function currentZurichDate() {
  return new Intl.DateTimeFormat("de-CH", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Zurich" }).format(new Date());
}

function requestedDateParts(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return { day: "—", month: "TBD" };
  const date = new Date(`${value}T12:00:00Z`);
  return {
    day: new Intl.DateTimeFormat("de-CH", { day: "2-digit", timeZone: "Europe/Zurich" }).format(date),
    month: new Intl.DateTimeFormat("de-CH", { month: "2-digit", timeZone: "Europe/Zurich" }).format(date)
  };
}

export default async function AdminDashboardPage() {
  const admin = await getCurrentAdmin();
  const { latestAppointments, latestEnquiries, stats } = await getAdminDashboardData();
  const openWork = stats.filter((stat) => ["Open Enquiries", "Active Appointments", "Live Chats"].includes(stat.label)).reduce((total, stat) => total + Number(stat.value || 0), 0);

  return (
    <AdminShell activePath="/admin/dashboard" admin={admin} eyebrow="Operations centre" title="Dashboard">
      <section className={styles.dashboardHero}>
        <div className={styles.dashboardHeroCopy}>
          <span className={styles.dashboardDate}>{currentZurichDate()} · Switzerland</span>
          <h2>Everything that needs attention, clearly arranged.</h2>
          <p>Review new requests, confirm appointments and move active opportunities forward from one place.</p>
        </div>
        <div className={styles.attentionMeter}><span>Open attention items</span><strong>{openWork}</strong><small>Enquiries, appointments and chats</small></div>
      </section>

      <section className={styles.statsGrid} aria-label="Admin summary">
        {stats.map((stat) => {
          const meta = statMeta[stat.label] || statMeta["Active Projects"];
          return <Link className={`${styles.metricCard} ${styles[`metric${meta.tone}`]}`} href={meta.href} key={stat.label}><span className={styles.metricContext}>{meta.label}</span><strong>{stat.value}</strong><div><span>{stat.label}</span><small>{stat.detail}</small></div></Link>;
        })}
      </section>

      <section className={styles.operationPanel}>
        <div className={styles.panelHeading}><div><span>Inbox</span><h2>Newest customer requests</h2><p>See who contacted Amigos, why, and on which date.</p></div><Link href="/admin/enquiries">View all enquiries</Link></div>
        <div className={styles.enquiryList}>
          {latestEnquiries.length ? latestEnquiries.map((enquiry) => <div className={styles.enquiryRow} key={enquiry.id}><div><strong data-admin-record>{enquiry.name}</strong><span>{enquiry.email}</span></div><div><strong>{enquiry.projectType}</strong><span>Received {enquiry.created}</span></div><div className={styles.dashboardRequestSummary}><AdminRequestSummary request={enquiry} compact /></div><AdminStatusSelect endpoint={`/api/admin/enquiries/${enquiry.id}`} options={["PENDING", "REVIEWING", "SCHEDULED", "COMPLETED", "CANCELLED"]} value={enquiry.status} /></div>) : <div className={styles.emptyState}><strong>Inbox is clear</strong><p>New website enquiries will appear here as soon as they arrive.</p></div>}
        </div>
      </section>

      <section className={styles.dashboardWorkGrid}>
        <article className={styles.operationPanel}>
          <div className={styles.panelHeading}><div><span>Schedule</span><h2>Latest appointments</h2><p>Requested dates and when each booking was received.</p></div><Link href="/admin/appointments">Open calendar</Link></div>
          <div className={styles.appointmentList}>
            {latestAppointments.length ? latestAppointments.map((appointment) => {
              const dateParts = requestedDateParts(appointment.date);
              return <div className={styles.appointmentRow} key={appointment.id}>
                <div className={styles.dateTile}><strong>{dateParts.day}</strong><span>{dateParts.month}</span></div>
                <div className={styles.appointmentMain}><strong data-admin-record>{appointment.customerName}</strong><span>{appointment.title}</span><small>Received {appointment.created} · Preferred {appointment.scheduled}{appointment.time && appointment.time !== "Pending" ? <> <span>at</span> {appointment.time}</> : ""}</small></div>
                <div className={styles.dashboardStatus} data-status={String(appointment.status || "").toLowerCase()}>{appointment.statusLabel}</div>
                <AdminStatusSelect endpoint={`/api/admin/appointments/${appointment.id}`} options={["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]} value={appointment.status} />
              </div>;
            }) : <div className={styles.emptyState}><strong>No appointments yet</strong><p>New online bookings and consultation requests will appear here.</p></div>}
          </div>
        </article>

        <aside className={styles.quickPanel}>
          <div className={styles.panelHeading}><div><span>Shortcuts</span><h2>Quick actions</h2><p>Go directly to the work you need.</p></div></div>
          <div className={styles.quickActionList}>{quickActions.map((action) => <Link href={action.href} key={action.href}><span className={styles.quickIcon}><DashboardIcon name={action.icon} /></span><span><strong>{action.title}</strong><small>{action.detail}</small></span><b aria-hidden="true">›</b></Link>)}</div>
        </aside>
      </section>

    </AdminShell>
  );
}
