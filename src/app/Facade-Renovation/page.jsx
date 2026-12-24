import AssetPageShell from "@/components/AssetPageShell";
import FacadeRenovationContent from "./FacadeRenovationContent";

import { publicCanonical } from "@/lib/publicSite";

export const metadata = {
  alternates: publicCanonical("/Facade-Renovation"),
  title: "Facade Renovation | Amigos Maler"
};

export default function Page() {
  return (
    <AssetPageShell
      css={["/facade.css"]}
      scripts={["/facade.js","/script.js"]}
      shell
      >
      <FacadeRenovationContent />
    </AssetPageShell>
  );
}
