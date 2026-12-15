import AssetPageShell from "@/components/AssetPageShell";
import { publicOrigin } from "@/lib/publicSite";
import ColorAndMaterialContent from "../../color-and-material/ColorAndMaterialContent";

export const metadata = {
  title: "Farbe & Tapete | Amigos Maler",
  description: "Farben, Tapeten und Oberflächen vorab im Amigos Design Studio visualisieren und professionell planen.",
  alternates: publicOrigin ? { canonical: `${publicOrigin}/dienstleistungen/farbe-und-tapete` } : undefined
};

export default function Page() {
  return (
    <AssetPageShell
      css={["/color-and-material.css"]}
      scripts={["/color-and-material.js", "/script.js"]}
      shell
    >
      <ColorAndMaterialContent />
    </AssetPageShell>
  );
}
