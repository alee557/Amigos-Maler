import Link from "next/link";
import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getAdminCustomerProfile } from "@/lib/adminStore";
import { getCurrentAdmin } from "@/lib/currentAdmin";
import styles from "@/components/admin/Admin.module.css";

export const metadata = { title: "Customer record | Amigos Maler", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const sections = [
  { key: "enquiries", title: "Enquiries", href: "/admin/enquiries", prefix: "request" },
  { key: "appointments", title: "Appointments", href: "/admin/appointments", prefix: "appointment" },
  { key: "projects", title: "Projects", href: "/admin/crm", prefix: "project" },
  { key: "orders", title: "Subscriptions", href: "/admin/orders", prefix: "order" }
];

export default async function AdminCustomerRecordPage({ params }) {
  const admin = await getCurrentAdmin();
  const { email } = await params;
  const profile = await getAdminCustomerProfile(decodeURIComponent(email));
  if (!profile) notFound();

  return (
    <AdminShell activePath="/admin/users" admin={admin} eyebrow="CRM" title="Customer record">
      <section className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <Link href="/admin/users">← All customers</Link>
            <h2 data-admin-record>{profile.customer.name}</h2>
            <p>{profile.customer.email} · {profile.customer.registered ? "Registered portal account" : "No portal account"}</p>
          </div>
        </div>
        <p>Enquiries, appointments, projects and subscriptions linked to this email address.</p>
      </section>
      {sections.map((section) => (
        <section className={styles.tableCard} key={section.key}>
          <div className={styles.tableHeader}><h2>{section.title}</h2><Link href={section.href}>View all</Link></div>
          {profile[section.key].length ? (
            <table className={styles.table}>
              <thead><tr><th>Record</th><th>Status</th><th>Created</th></tr></thead>
              <tbody>{profile[section.key].map((record) => (
                <tr key={record.id}>
                  <td><Link href={`${section.href}#${section.prefix}-${encodeURIComponent(record.id)}`}>{record.label}</Link></td>
                  <td>{record.statusLabel}</td>
                  <td>{record.created}</td>
                </tr>
              ))}</tbody>
            </table>
          ) : <p className={styles.emptyState}>No records yet.</p>}
        </section>
      ))}
    </AdminShell>
  );
}
