import AssetPageShell from "@/components/AssetPageShell";
import DrywallContent from "./DrywallContent";

import { publicCanonical } from "@/lib/publicSite";

export const metadata = {
  alternates: publicCanonical("/Drywall"),
  title: "Drywall | Amigos Maler"
};

export default function Page() {
  return (
    <AssetPageShell
      css={["/drywall.css"]}
      scripts={["/drywall.js","/script.js"]}
      shell
      >
      <DrywallContent />
    </AssetPageShell>
  );
}
