import type { Metadata } from "next";
import GardeSession from "@/components/espace/GardeSession";
import ListeSignalements from "@/components/espace/ListeSignalements";

export const metadata: Metadata = {
  title: "Signalements · AllôPro",
};

export default function PageSignalements() {
  return (
    <GardeSession>
      <ListeSignalements />
    </GardeSession>
  );
}