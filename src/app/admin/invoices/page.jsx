import AdminShell from "@/components/admin/AdminShell";
import { getAdminInvoices } from "@/lib/adminStore";
import { getCurrentAdmin } from "@/lib/currentAdmin";
import styles from "@/components/admin/Admin.module.css";

export const metadata = { title: "Invoices | Amigos Maler", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminInvoicesPage() {
  const admin = await getCurrentAdmin();
  const invoices = await getAdminInvoices();

  return (
    <AdminShell activePath="/admin/invoices" admin={admin} eyebrow="CRM" title="Invoices">
      <section className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Invoice records</h2>
            <p>Customer invoices currently recorded in the Amigos portal.</p>
          </div>
        </div>
        {invoices.length ? (
          <table className={styles.table}>
            <thead><tr><th>Invoice</th><th>Customer</th><th>Service</th><th>Amount</th><th>Status</th><th>Issued</th><th>Due date</th></tr></thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>{invoice.invoiceNo}</td>
                  <td><strong data-admin-record>{invoice.customerName}</strong><br /><span>{invoice.customerEmail}</span></td>
                  <td>{invoice.service}</td>
                  <td>{invoice.amount}</td>
                  <td>{invoice.statusLabel}</td>
                  <td>{invoice.issued}</td>
                  <td>{invoice.due}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div className={styles.emptyState}>No invoices yet.</div>}
      </section>
    </AdminShell>
  );
}
