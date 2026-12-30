import type { Metadata } from "next";
import GardeSession from "@/components/espace/GardeSession";
import ProfilsPrestataires from "@/components/espace/ProfilsPrestataires";

export const metadata: Metadata = {
  title: "Profils prestataires",
};

export default function PageProfils() {
  return (
    <GardeSession>
      <ProfilsPrestataires />
    </GardeSession>
  );
}