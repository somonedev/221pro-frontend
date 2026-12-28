"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DemandeCarte from "@/components/espace/DemandeCarte";
import { useMoi } from "@/components/espace/GardeSession";
import { getDemandes } from "@/lib/api";
import { trierMissions } from "@/lib/regles";
import { LIBELLES_STATUT, type Demande, type StatutDemande } from "@/lib/types";

const FILTRES: (StatutDemande | "toutes")[] = ["toutes", "acceptee", "en_cours", "terminee"];

export default function MesMissions() {
  const router = useRouter();
  const moi = useMoi();
  const [missions, setMissions] = useState<Demande[] | null>(null);
  const [filtre, setFiltre] = useState<StatutDemande | "toutes">("toutes");

  // Cette page est réservée aux prestataires.
  useEffect(() => {
    if (moi.role !== "prestataire") router.replace("/espace");
  }, [moi.role, router]);

  useEffect(() => {
    let annule = false;
    async function charger() {
      const liste = await getDemandes({ prestataireId: moi.id });
      if (!annule) setMissions(trierMissions(liste));
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [moi.id]);

  const visibles =
    missions === null ? [] : filtre === "toutes" ? missions : missions.filter((m) => m.statut === filtre);

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-ocean">Espace prestataire</p>
      <h1 className="mt-1 text-3xl font-extrabold">Mes missions</h1>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
        {FILTRES.map((valeur) => (
          <button
            key={valeur}
            onClick={() => setFiltre(valeur)}
            aria-pressed={filtre === valeur}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              filtre === valeur
                ? "border-navy bg-navy text-white"
                : "border-line bg-white text-muted hover:border-sky"
            }`}
          >
            {valeur === "toutes" ? "Toutes" : LIBELLES_STATUT[valeur]}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {missions === null && <p className="text-muted">Chargement de vos missions…</p>}

        {missions !== null && missions.length === 0 && (
          <div className="rounded-3xl border border-dashed border-line bg-white p-10 text-center">
            <p className="text-lg font-bold">Vous n&apos;avez pas encore de mission</p>
            <p className="mt-2 text-muted">
              Acceptez une demande disponible dans vos métiers pour commencer.
            </p>
            <Link
              href="/espace"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-bold text-navy"
            >
              Voir les demandes disponibles
            </Link>
          </div>
        )}

        {missions !== null && missions.length > 0 && visibles.length === 0 && (
          <p className="text-muted">Aucune mission avec ce statut.</p>
        )}

        {visibles.map((mission) => (
          <DemandeCarte key={mission.id} demande={mission} />
        ))}
      </div>
    </div>
  );
}