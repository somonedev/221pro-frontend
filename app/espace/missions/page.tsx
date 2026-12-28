import type { Metadata } from "next";
import GardeSession from "@/components/espace/GardeSession";
import MesMissions from "@/components/espace/MesMissions";

export const metadata: Metadata = {
  title: "Mes missions · AllôPro",
};

export default function PageMissions() {
  return (
    <GardeSession>
      <MesMissions />
    </GardeSession>
  );
}