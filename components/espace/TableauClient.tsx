"use client";

import { BoutonPhoto } from "@/components/profil/PhotoProfil";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PlusCircle } from "lucide-react";
import DemandeCarte from "@/components/espace/DemandeCarte";
import { useMoi } from "@/components/espace/GardeSession";
import { getDemandes } from "@/lib/api";
import { LIBELLES_STATUT, type Demande, type StatutDemande } from "@/lib/types";

const STATUTS: StatutDemande[] = ["en_attente", "acceptee", "en_cours", "terminee"];

export default function TableauClient() {
  const moi = useMoi();
  const [demandes, setDemandes] = useState<Demande[] | null>(null);
  const [filtre, setFiltre] = useState<StatutDemande | "toutes">("toutes");

  // Le chargement se relance chaque fois que la page redevient visible : la liste est
  // donc à jour après avoir publié une demande ou changé un statut.
  useEffect(() => {
    let annule = false;
    async function charger() {
      const liste = await getDemandes({ clientId: moi.id });
      if (!annule) setDemandes(liste);
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [moi.id]);

  const visibles =
    demandes === null ? [] : filtre === "toutes" ? demandes : demandes.filter((d) => d.statut === filtre);
  const compte = (statut: StatutDemande) => demandes?.filter((d) => d.statut === statut).length ?? 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-ocean">Espace client</p>
          <div className="mt-2 flex items-center gap-4">
            <BoutonPhoto moi={moi} taille="h-16 w-16 text-xl" />
            <h1 className="text-3xl font-extrabold">Bonjour, {moi.nom}</h1>
          </div>
        </div>
        <Link
          href="/espace/demandes/nouvelle"
          className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-bold text-navy shadow-lg shadow-accent/20 transition hover:brightness-110"
        >
          <PlusCircle className="h-5 w-5" /> Nouvelle demande
        </Link>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATUTS.map((statut) => (
          <div key={statut} className="rounded-2xl border border-line bg-white p-5">
            <dt className="text-sm text-muted">{LIBELLES_STATUT[statut]}</dt>
            <dd className="mt-1 text-3xl font-extrabold">{demandes === null ? "–" : compte(statut)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
        {(["toutes", ...STATUTS] as const).map((valeur) => (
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
        {demandes === null && <p className="text-muted">Chargement de vos demandes…</p>}

        {demandes !== null && demandes.length === 0 && (
          <div className="rounded-3xl border border-dashed border-line bg-white p-10 text-center">
            <p className="text-lg font-bold">Vous n&apos;avez pas encore de demande</p>
            <p className="mt-2 text-muted">
              Décrivez votre besoin : un professionnel de votre quartier pourra l&apos;accepter.
            </p>
            <Link
              href="/espace/demandes/nouvelle"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-bold text-navy"
            >
              Publier ma première demande
            </Link>
          </div>
        )}

        {demandes !== null && demandes.length > 0 && visibles.length === 0 && (
          <p className="text-muted">Aucune demande avec ce statut.</p>
        )}

        {visibles.map((demande) => (
          <DemandeCarte key={demande.id} demande={demande} />
        ))}
      </div>
    </div>
  );
}