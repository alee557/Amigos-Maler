import PortalShell from "@/components/customer/PortalShell";
import StatusBadge from "@/components/customer/StatusBadge";
import { getCurrentCustomerPortalData } from "@/lib/currentCustomer";
import styles from "@/components/customer/Portal.module.css";

export const dynamic="force-dynamic";
export const metadata={title:"My Orders | Amigos",robots:{index:false,follow:false}};

const hours = new Intl.NumberFormat("de-CH", { maximumFractionDigits: 2 });
const francs = new Intl.NumberFormat("de-CH", { style: "currency", currency: "CHF" });

export default async function CustomerOrdersPage(){
  const data=await getCurrentCustomerPortalData();
  return (
    <PortalShell title="Orders & Subscriptions" eyebrow="My Amigos" activePath="/customer/orders" customerProfile={data.customerProfile}>
      <section className={styles.tableCard}>
        <div className={styles.tableHeader}><div><h2>Your subscription orders</h2><p>Confirmed orders and activation status.</p></div></div>
        <table className={styles.table}>
          <thead><tr><th>Reference</th><th>Plan</th><th>Billing</th><th>Net amount</th><th>Status</th><th>Contract balance</th></tr></thead>
          <tbody>
            {data.orders.map((order) => (
              <tr key={order.orderNo}>
                <td><strong>{order.orderNo}</strong></td>
                <td>{order.planName}</td><td>{order.billingInterval}</td><td>{order.amount}</td>
                <td><StatusBadge status={order.statusLabel} /></td>
                <td>
                  {order.balance ? (
                    <details>
                      <summary>{hours.format(order.balance.availableMinutes / 60)} h <span>available</span></summary>
                      <dl>
                        <dt>Contract period</dt><dd>{order.balance.periodStart} – {order.balance.periodEnd}</dd>
                        <dt>Reserved time</dt><dd>{hours.format(order.balance.reservedMinutes / 60)} h</dd>
                        <dt>Used time</dt><dd>{hours.format(order.balance.usedMinutes / 60)} h</dd>
                        <dt>Unused paid credit</dt><dd>{francs.format(order.balance.unusedPaidCreditCents / 100)}</dd>
                        <dt>Report reference</dt><dd>{order.balance.reportReference}</dd>
                      </dl>
                    </details>
                  ) : "Awaiting verified balance"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </PortalShell>
  );
}
