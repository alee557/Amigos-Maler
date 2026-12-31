import AdminShell from "@/components/admin/AdminShell";
import SubscriptionContractEditor from "@/components/admin/SubscriptionContractEditor";
import SubscriptionBalanceEditor from "@/components/admin/SubscriptionBalanceEditor";
import { getCurrentAdmin } from "@/lib/currentAdmin";
import { getAdminSubscriptionOrders } from "@/lib/orderStore";
import styles from "@/components/admin/Admin.module.css";

export const dynamic="force-dynamic";
export const metadata={title:"Orders | Amigos Admin",robots:{index:false,follow:false}};

function hours(minutes) {
  if (minutes == null) return "—";
  return `${new Intl.NumberFormat("de-CH", { maximumFractionDigits: 1 }).format(minutes / 60)} h`;
}

function swissDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("de-CH", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Zurich" }).format(new Date(`${value}T12:00:00Z`));
}

export default async function AdminOrdersPage(){
  const admin=await getCurrentAdmin();
  const orders=await getAdminSubscriptionOrders();
  const activeCount=orders.filter((order)=>order.subscriptionStatus === "ACTIVE").length;
  return <AdminShell activePath="/admin/orders" admin={admin} eyebrow="Property Care" title="Subscriptions">
    <section className={styles.tableCard}><div className={styles.tableHeader}><div><h2>Property Care subscriptions</h2><p><strong>{activeCount}</strong> <span>active</span> · <strong>{orders.length}</strong> <span>total</span>. <span>Contracts, time balances and upcoming appointments.</span></p></div></div>
    <table className={styles.crmTable}><thead><tr><th>Order</th><th>Customer</th><th>Plan</th><th>Contract</th><th>Balance</th><th>Next appointment</th><th>Billing</th><th>Total</th><th>Status</th><th>Property</th><th>Created</th></tr></thead><tbody>{orders.map((order)=><tr key={order.orderNo} id={`order-${order.orderNo}`}><td><strong>{order.orderNo}</strong>{order.subscriptionId && <>
            <SubscriptionContractEditor order={order} />
            <SubscriptionBalanceEditor subscriptionId={order.subscriptionId} />
          </>}</td><td><span data-admin-record>{order.name}</span><br/><span>{order.email}</span></td><td>{order.planName}</td>
          <td>{swissDate(order.startsOn)} – {swissDate(order.endsOn)}</td>
          <td>{order.availableMinutes == null ? "No verified balance yet" : <><strong>{hours(order.availableMinutes)} <span>available</span></strong><br/>{hours(order.usedMinutes)} <span>used</span> · {hours(order.reservedMinutes)} <span>reserved</span><br/><small><span>Recorded through</span> {swissDate(order.balancePeriodEnd)}</small></>}</td>
          <td>{order.upcomingDate ? <>{swissDate(order.upcomingDate)} {order.upcomingTime}<br/><small>{order.upcomingStatus}</small></> : "—"}</td>
          <td>{order.billingInterval}</td><td>{order.amount}</td><td>{order.statusLabel}</td><td data-admin-record>{order.propertyAddress}</td><td>{order.created}</td></tr>)}</tbody></table></section></AdminShell>;
}
