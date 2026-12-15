import PortalShell from "@/components/customer/PortalShell";
import StatusBadge from "@/components/customer/StatusBadge";
import { getCurrentCustomerPortalData } from "@/lib/currentCustomer";
import styles from "@/components/customer/Portal.module.css";

export const dynamic="force-dynamic";
export const metadata={title:"My Orders | Amigos",robots:{index:false,follow:false}};

export default async function CustomerOrdersPage(){
  const data=await getCurrentCustomerPortalData();
  return <PortalShell title="Orders & Subscriptions" eyebrow="My Amigos" activePath="/customer/orders" customerProfile={data.customerProfile}><section className={styles.tableCard}><div className={styles.tableHeader}><div><h2>Your subscription orders</h2><p>Confirmed orders and activation status.</p></div></div><table className={styles.table}><tbody>{data.orders.map((order)=><tr key={order.orderNo}><td><strong>{order.orderNo}</strong></td><td>{order.planName}</td><td>{order.billingInterval}</td><td>{order.amount}</td><td><StatusBadge status={order.statusLabel}/></td></tr>)}</tbody></table></section></PortalShell>;
}
