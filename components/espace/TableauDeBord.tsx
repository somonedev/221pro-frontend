"use client";

import { useMoi } from "@/components/espace/GardeSession";
import TableauAdmin from "@/components/espace/TableauAdmin";
import TableauClient from "@/components/espace/TableauClient";
import TableauPrestataire from "@/components/espace/TableauPrestataire";

export default function TableauDeBord() {
  const moi = useMoi();
  if (moi.role === "client") return <TableauClient />;
  if (moi.role === "prestataire") return <TableauPrestataire moi={moi} />;
  return <TableauAdmin />;
}