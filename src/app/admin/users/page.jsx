import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { getAdminCustomers } from "@/lib/adminStore";
import { getCurrentAdmin } from "@/lib/currentAdmin";
import styles from "@/components/admin/Admin.module.css";

export const metadata = {
  title: "Admin Users | Amigos Maler",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await getCurrentAdmin();
  const customers = await getAdminCustomers();

  return (
    <AdminShell activePath="/admin/users" admin={admin} eyebrow="CRM" title="Customers">
      <section className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Customer records</h2>
            <p>All known customers, including enquiries and orders without a portal account. Records are grouped by email.</p>
          </div>
        </div>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Portal access</th>
              <th>Joined</th>
              <th>Enquiries</th>
              <th>Appointments</th>
              <th>Invoices</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td><Link href={`/admin/users/${encodeURIComponent(customer.email)}`} data-admin-record>{customer.name}</Link></td>
                <td>{customer.email}</td>
                <td>{customer.registered ? "Registered" : "No account"}</td>
                <td>{customer.joined}</td>
                <td>{customer.enquiries}</td>
                <td>{customer.appointments}</td>
                <td>{customer.invoices}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AdminShell>
  );
}
