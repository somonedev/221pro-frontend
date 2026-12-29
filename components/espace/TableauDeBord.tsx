"use client";

import { InvitationPhoto } from "@/components/profil/PhotoProfil";
import { useMoi } from "@/components/espace/GardeSession";
import TableauAdmin from "@/components/espace/TableauAdmin";
import TableauClient from "@/components/espace/TableauClient";
import TableauPrestataire from "@/components/espace/TableauPrestataire";

export default function TableauDeBord() {
  const moi = useMoi();
  if (moi.role === "admin") return <TableauAdmin />;
  return (
    <>
      <InvitationPhoto moi={moi} />
      {moi.role === "client" ? <TableauClient /> : <TableauPrestataire moi={moi} />}
    </>
  );
}