import type { Metadata } from "next";
import FormulaireDemande from "@/components/espace/FormulaireDemande";
import GardeSession from "@/components/espace/GardeSession";

export const metadata: Metadata = {
  title: "Nouvelle demande · AllôPro",
};

export default function PageNouvelleDemande() {
  return (
    <GardeSession>
      <FormulaireDemande />
    </GardeSession>
  );
}