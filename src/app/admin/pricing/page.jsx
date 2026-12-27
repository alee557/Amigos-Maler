import AdminShell from "@/components/admin/AdminShell";
import { getCurrentAdmin } from "@/lib/currentAdmin";
import { canManagePricing, getPricingHistory, loadPricingSettings } from "@/lib/offerCalculator/pricingStore";
import PricingEditor from "./PricingEditor";

export const metadata = {
  title: "Calculator Pricing | Amigos Maler Admin",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

export default async function AdminPricingPage() {
  const admin = await getCurrentAdmin();
  const [settings, history, canEdit] = await Promise.all([
    loadPricingSettings(), getPricingHistory(), canManagePricing(admin.email)
  ]);

  return (
    <AdminShell activePath="/admin/pricing" admin={admin} eyebrow="Angebotsrechner" title="Kalkulator-Preisverwaltung">
      <PricingEditor initialSettings={settings} initialHistory={history} canEdit={canEdit} />
    </AdminShell>
  );
}
