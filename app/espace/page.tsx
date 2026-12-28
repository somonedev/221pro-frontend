import type { Metadata } from "next";
import GardeSession from "@/components/espace/GardeSession";
import TableauDeBord from "@/components/espace/TableauDeBord";

export const metadata: Metadata = {
  title: "Mon espace · AllôPro",
};

export default function PageEspace() {
  return (
    <GardeSession>
      <TableauDeBord />
    </GardeSession>
  );
}