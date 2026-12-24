import AssetPageShell from "@/components/AssetPageShell";
import SprayPaintingContent from "./SprayPaintingContent";

import { publicCanonical } from "@/lib/publicSite";

export const metadata = { alternates: publicCanonical("/spray-painting"), title: "Spray Painting | Amigos Maler" };

export default function Page() {
  return (
    <AssetPageShell
      css={["/spray-painting.css"]}
      scripts={["/spray-painting.js","/script.js"]}
      shell>
      <SprayPaintingContent />
    </AssetPageShell>
  );
}
