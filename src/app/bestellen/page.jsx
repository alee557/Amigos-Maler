import { cookies } from "next/headers";
import SharedPageShell from "@/components/SharedPageShell";
import OrderConfigurator from "./OrderConfigurator";
import { getSubscriptionPlan } from "@/lib/subscriptionCatalog";
import { SESSION_COOKIE, verifyCustomerSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Home Care subscription | Amigos Maler",
  description: "Configure and place an Amigos Home Care or Business Partner subscription order.",
};

export default async function OrderPage({ searchParams }) {
  const params = await searchParams;
  const initialPlan = getSubscriptionPlan(params?.plan)?.id || "home-plus";
  const cookieStore = await cookies();
  const session = await verifyCustomerSession(cookieStore.get(SESSION_COOKIE)?.value);
  const customerEmail = session?.role === "customer" ? session.email : "";

  return (
    <SharedPageShell>
      <OrderConfigurator initialPlan={initialPlan} appointmentRequested={params?.appointment === "1"} customerEmail={customerEmail} />
    </SharedPageShell>
  );
}
