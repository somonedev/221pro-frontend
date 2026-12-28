"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import DemandeCarte from "@/components/espace/DemandeCarte";
import { useMoi } from "@/components/espace/GardeSession";
import { getDemandes, getStatistiques } from "@/lib/api";
import { LIBELLES_STATUT, type Demande, type Statistiques, type StatutDemande } from "@/lib/types";

const STATUTS: StatutDemande[] = ["en_attente", "acceptee", "en_cours", "terminee"];

interface Donnees {
  stats: Statistiques;
  recentes: Demande[];
}

function Tache({ href, nombre, singulier, pluriel }: { href: string; nombre: number; singulier: string; pluriel: string }) {
  if (nombre === 0) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-5 text-muted">
        <CheckCircle2 className="h-6 w-6 text-emerald-500" />
        <span>Aucun {singulier} en attente</span>
      </div>
    );
  }
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-5 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <span>
        <span className="text-3xl font-extrabold">{nombre}</span>{" "}
        <span className="font-semibold">{nombre > 1 ? pluriel : singulier}</span>
      </span>
      <ArrowRight className="h-5 w-5 text-ocean" />
    </Link>
  );
}

export default function TableauAdmin() {
  const moi = useMoi();
  const [donnees, setDonnees] = useState<Donnees | null>(null);

  useEffect(() => {
    let annule = false;
    async function charger() {
      const [stats, demandes] = await Promise.all([getStatistiques(moi.id), getDemandes()]);
      if (!annule && stats) setDonnees({ stats, recentes: demandes.slice(0, 5) });
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [moi.id]);

  const stats = donnees?.stats;
  const totalDemandes = stats ? STATUTS.reduce((total, s) => total + stats.demandes[s], 0) : undefined;

  const cartes = [
    { libelle: "Clients", valeur: stats?.clients },
    { libelle: "Prestataires", valeur: stats?.prestataires },
    { libelle: "Demandes", valeur: totalDemandes },
    {
      libelle: "Avis vérifiés",
      valeur: stats?.avis.nombre,
      detail: stats?.avis.moyenne != null ? `Moyenne ${stats.avis.moyenne.toLocaleString("fr-FR")} / 5` : undefined,
    },
  ];

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-ocean">Espace administrateur</p>
      <h1 className="mt-1 text-3xl font-extrabold">Bonjour, {moi.nom}</h1>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold">À traiter</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {stats ? (
            <>
              <Tache
                href="/espace/profils"
                nombre={stats.profilsAVerifier}
                singulier="profil à vérifier"
                pluriel="profils à vérifier"
              />
              <Tache
                href="/espace/signalements"
                nombre={stats.signalementsOuverts}
                singulier="signalement ouvert"
                pluriel="signalements ouverts"
              />
            </>
          ) : (
            <p className="text-muted">Chargement…</p>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold">La plateforme</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cartes.map(({ libelle, valeur, detail }) => (
            <div key={libelle} className="rounded-2xl border border-line bg-white p-5">
              <dt className="text-sm text-muted">{libelle}</dt>
              <dd className="mt-1 text-3xl font-extrabold">{valeur ?? "–"}</dd>
              {detail && <p className="mt-1 text-xs text-muted">{detail}</p>}
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold">Demandes par statut</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATUTS.map((statut) => (
            <div key={statut} className="rounded-2xl border border-line bg-white p-5">
              <dt className="text-sm text-muted">{LIBELLES_STATUT[statut]}</dt>
              <dd className="mt-1 text-3xl font-extrabold">{stats ? stats.demandes[statut] : "–"}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold">Dernières demandes</h2>
        <div className="mt-4 space-y-3">
          {donnees === null && <p className="text-muted">Chargement…</p>}
          {donnees?.recentes.length === 0 && <p className="text-muted">Aucune demande pour le moment.</p>}
          {donnees?.recentes.map((demande) => (
            <DemandeCarte key={demande.id} demande={demande} />
          ))}
        </div>
      </section>
    </div>
  );
}