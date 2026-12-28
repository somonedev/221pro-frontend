import type { Metadata } from "next";
import { Suspense } from "react";
import DetailDemande from "@/components/espace/DetailDemande";
import GardeSession from "@/components/espace/GardeSession";

export const metadata: Metadata = {
  title: "Demande · AllôPro",
};

async function ContenuDemande({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <GardeSession>
      <DetailDemande id={id} />
    </GardeSession>
  );
}

export default function PageDemande({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-muted">Chargement de la demande…</p>}>
      <ContenuDemande params={params} />
    </Suspense>
  );
}