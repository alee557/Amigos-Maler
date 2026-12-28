import AdminShell from "@/components/admin/AdminShell";
import SubscriptionContractEditor from "@/components/admin/SubscriptionContractEditor";
import SubscriptionBalanceEditor from "@/components/admin/SubscriptionBalanceEditor";
import { getCurrentAdmin } from "@/lib/currentAdmin";
import { getAdminSubscriptionOrders } from "@/lib/orderStore";
import styles from "@/components/admin/Admin.module.css";

export const dynamic="force-dynamic";
export const metadata={title:"Orders | Amigos Admin",robots:{index:false,follow:false}};

export default async function AdminOrdersPage(){
  const [admin,orders]=await Promise.all([getCurrentAdmin(),getAdminSubscriptionOrders()]);
  return <AdminShell activePath="/admin/orders" admin={admin} eyebrow="Subscriptions" title="Orders"><section className={styles.tableCard}><div className={styles.tableHeader}><div><h2>Confirmed subscription orders</h2><p>Customer, plan, billing and activation status.</p></div></div><table className={styles.crmTable}><thead><tr><th>Order</th><th>Customer</th><th>Plan</th><th>Billing</th><th>Total</th><th>Status</th><th>Property</th><th>Created</th></tr></thead><tbody>{orders.map((order)=><tr key={order.orderNo}><td><strong>{order.orderNo}</strong>{order.subscriptionId && <>
            <SubscriptionContractEditor order={order} />
            <SubscriptionBalanceEditor subscriptionId={order.subscriptionId} />
          </>}</td><td><span data-admin-record>{order.name}</span><br/><span>{order.email}</span></td><td>{order.planName}</td><td>{order.billingInterval}</td><td>{order.amount}</td><td>{order.statusLabel}</td><td data-admin-record>{order.propertyAddress}</td><td>{order.created}</td></tr>)}</tbody></table></section></AdminShell>;
}
