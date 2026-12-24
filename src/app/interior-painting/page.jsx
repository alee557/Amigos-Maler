import AssetPageShell from "@/components/AssetPageShell";
import InteriorPaintingContent from "./InteriorPaintingContent";

import { publicCanonical } from "@/lib/publicSite";

export const metadata = {
  alternates: publicCanonical("/interior-painting"),
  title: "Interior Painting | Amigos Maler"
};

export default function Page() {
  return (
    <AssetPageShell
      css={["/interior-painting-service.css"]}
      scripts={["/interior-painting-service.js","/script.js"]}
      shell
      >
      <InteriorPaintingContent />
    </AssetPageShell>
  );
}
