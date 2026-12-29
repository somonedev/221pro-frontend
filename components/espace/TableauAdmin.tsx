"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import CompteurAnime from "@/components/espace/admin/CompteurAnime";
import VueEnDirect from "@/components/espace/admin/VueEnDirect";
import DemandeCarte from "@/components/espace/DemandeCarte";
import { useMoi } from "@/components/espace/GardeSession";
import { getDemandes, getStatistiques } from "@/lib/api";
import { LIBELLES_STATUT, type Demande, type Statistiques, type StatutDemande } from "@/lib/types";

const STATUTS: StatutDemande[] = ["en_attente", "acceptee", "en_cours", "terminee"];
const COULEURS: Record<StatutDemande, string> = {
  en_attente: "bg-amber-500",
  acceptee: "bg-sky",
  en_cours: "bg-ocean",
  terminee: "bg-emerald-600",
};

interface Donnees {
  stats: Statistiques;
  demandes: Demande[];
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
        <span className="text-3xl font-extrabold"><CompteurAnime valeur={nombre} /></span>{" "}
        <span className="font-semibold">{nombre > 1 ? pluriel : singulier}</span>
      </span>
      <ArrowRight className="h-5 w-5 text-ocean" />
    </Link>
  );
}

export default function TableauAdmin() {
  const moi = useMoi();
  const [donnees, setDonnees] = useState<Donnees | null>(null);

  const [version, setVersion] = useState(0);

  // Mise à jour en direct quand un autre onglet modifie les données.
  useEffect(() => {
    function surChangement(evenement: StorageEvent) {
      if (evenement.key?.startsWith("allopro.v")) setVersion((v) => v + 1);
    }
    window.addEventListener("storage", surChangement);
    return () => window.removeEventListener("storage", surChangement);
  }, []);

  useEffect(() => {
    let annule = false;
    async function charger() {
      const [stats, demandes] = await Promise.all([getStatistiques(moi.id), getDemandes()]);
      if (!annule && stats) setDonnees({ stats, demandes, recentes: demandes.slice(0, 5) });
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [moi.id, version]);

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

      {donnees && (
        <section className="mt-10">
          <VueEnDirect adminId={moi.id} demandes={donnees.demandes} />
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-extrabold">La plateforme</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cartes.map(({ libelle, valeur, detail }) => (
            <div key={libelle} className="rounded-2xl border border-line bg-white p-5">
              <dt className="text-sm text-muted">{libelle}</dt>
              <dd className="mt-1 text-3xl font-extrabold">{valeur === undefined ? "–" : <CompteurAnime valeur={valeur} />}</dd>
              {detail && <p className="mt-1 text-xs text-muted">{detail}</p>}
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold">Demandes par statut</h2>
        {stats && totalDemandes ? (
          <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-line" aria-hidden>
            {STATUTS.map((statut) => (
              <div
                key={statut}
                className={`${COULEURS[statut]} transition-[width] duration-1000 starting:w-0!`}
                style={{ width: `${(stats.demandes[statut] / totalDemandes) * 100}%` }}
              />
            ))}
          </div>
        ) : null}
        <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATUTS.map((statut) => (
            <div key={statut} className="rounded-2xl border border-line bg-white p-5">
              <dt className="flex items-center gap-2 text-sm text-muted">
                <span className={`h-2.5 w-2.5 rounded-full ${COULEURS[statut]}`} /> {LIBELLES_STATUT[statut]}
              </dt>
              <dd className="mt-1 text-3xl font-extrabold">{stats ? <CompteurAnime valeur={stats.demandes[statut]} /> : "–"}</dd>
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