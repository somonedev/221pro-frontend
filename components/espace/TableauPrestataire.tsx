"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, Info, Moon } from "lucide-react";
import Disponibilite from "@/components/espace/Disponibilite";
import { BoutonPhoto } from "@/components/profil/PhotoProfil";
import DemandeCarte from "@/components/espace/DemandeCarte";
import RechercheDemandes from "@/components/espace/recherche/RechercheDemandes";
import NoteEtoiles from "@/components/espace/NoteEtoiles";
import {
  getAvisDuPrestataire,
  getDemandes,
  getDemandesDisponibles,
  getNoteMoyenne,
} from "@/lib/api";
import { formaterDate } from "@/lib/format";
import { trierMissions } from "@/lib/regles";
import { LIBELLES_METIER, type Avis, type Demande, type Utilisateur } from "@/lib/types";

type MoiPrestataire = Extract<Utilisateur, { role: "prestataire" }>;

interface Donnees {
  disponibles: Demande[];
  missions: Demande[];
  note: { moyenne: number | null; nombre: number };
  avis: Avis[];
}

export default function TableauPrestataire({ moi }: { moi: MoiPrestataire }) {
  const [donnees, setDonnees] = useState<Donnees | null>(null);

  const [version, setVersion] = useState(0);

  // Un client publie dans un autre onglet : la nouvelle demande arrive en direct.
  useEffect(() => {
    function surChangement(evenement: StorageEvent) {
      if (evenement.key?.startsWith("allopro.v")) setVersion((v) => v + 1);
    }
    window.addEventListener("storage", surChangement);
    return () => window.removeEventListener("storage", surChangement);
  }, []);

  // Rechargé à chaque retour sur la page : une demande acceptée disparaît de la liste.
  useEffect(() => {
    let annule = false;
    async function charger() {
      const [disponibles, missions, note, avis] = await Promise.all([
        getDemandesDisponibles(moi.id),
        getDemandes({ prestataireId: moi.id }),
        getNoteMoyenne(moi.id),
        getAvisDuPrestataire(moi.id),
      ]);
      if (!annule) setDonnees({ disponibles, missions, note, avis });
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [moi.id, version]);

  const compte = (statut: Demande["statut"]) =>
    donnees?.missions.filter((m) => m.statut === statut).length ?? 0;

  const statistiques = [
    { libelle: "Demandes disponibles", valeur: moi.disponible === false ? donnees && 0 : donnees?.disponibles.length },
    { libelle: "À démarrer", valeur: donnees && compte("acceptee") },
    { libelle: "En cours", valeur: donnees && compte("en_cours") },
    { libelle: "Terminées", valeur: donnees && compte("terminee") },
  ];

  const missionsActives = donnees
    ? trierMissions(donnees.missions.filter((m) => m.statut !== "terminee")).slice(0, 3)
    : [];

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-ocean">Espace prestataire</p>
      <div className="mt-2 flex items-center gap-4">
        <BoutonPhoto moi={moi} taille="h-16 w-16 text-xl" />
        <h1 className="text-3xl font-extrabold">Bonjour, {moi.nom}</h1>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
        {moi.metiers.map((m) => LIBELLES_METIER[m]).join(" · ")}
        {moi.profilVerifie && (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky/20 px-2.5 py-0.5 text-xs font-bold text-ocean">
            <BadgeCheck className="h-3.5 w-3.5" /> Profil vérifié
          </span>
        )}
      </p>

      <Disponibilite moi={moi} />

      {!moi.profilVerifie && (
        <div className="mt-6 flex gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-sm text-amber-800">
          <Info className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Profil en cours d&apos;examen.</strong> Notre équipe vérifie vos informations.
            Vous pouvez déjà recevoir des demandes ; le badge « Profil vérifié » apparaîtra une
            fois la validation faite.
          </p>
        </div>
      )}

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statistiques.map(({ libelle, valeur }) => (
          <div key={libelle} className="rounded-2xl border border-line bg-white p-5">
            <dt className="text-sm text-muted">{libelle}</dt>
            <dd className="mt-1 text-3xl font-extrabold">{valeur ?? "–"}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-extrabold">Demandes disponibles dans vos métiers</h2>
        {moi.disponible === false ? (
          <div className="rounded-3xl border border-dashed border-line bg-white p-8 text-center">
            <Moon className="mx-auto h-8 w-8 text-ocean" />
            <p className="mt-3 font-bold">Les nouvelles demandes sont en pause</p>
            <p className="mt-1 text-sm text-muted">
              Les clients ne vous voient pas dans leurs recherches. Vos missions en cours restent accessibles.
            </p>
          </div>
        ) : donnees === null ? (
          <p className="text-muted">Chargement des demandes…</p>
        ) : (
          <RechercheDemandes
            moi={moi}
            demandes={donnees.disponibles}
            onAcceptee={() => setVersion((v) => v + 1)}
          />
        )}
      </section>

      {missionsActives.length > 0 && (
        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-xl font-extrabold">Vos missions à suivre</h2>
            <Link href="/espace/missions" className="text-sm font-semibold text-ocean hover:underline">
              Toutes mes missions
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {missionsActives.map((mission) => (
              <DemandeCarte key={mission.id} demande={mission} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-extrabold">Votre réputation</h2>
        <div className="mt-4 rounded-3xl border border-line bg-white p-6">
          {donnees === null ? (
            <p className="text-muted">Chargement…</p>
          ) : donnees.note.moyenne === null ? (
            <p className="text-muted">
              Vos premiers avis apparaîtront ici une fois vos missions terminées.
            </p>
          ) : (
            <>
              <p className="flex flex-wrap items-center gap-3">
                <NoteEtoiles note={Math.round(donnees.note.moyenne)} />
                <span className="font-bold">{donnees.note.moyenne.toLocaleString("fr-FR")} / 5</span>
                <span className="text-sm text-muted">
                  ({donnees.note.nombre} avis vérifié{donnees.note.nombre > 1 ? "s" : ""})
                </span>
              </p>
              <ul className="mt-5 divide-y divide-line">
                {donnees.avis.slice(0, 3).map((avis) => (
                  <li key={avis.id} className="py-4 first:pt-0 last:pb-0">
                    <NoteEtoiles note={avis.note} taille="h-4 w-4" />
                    {avis.commentaire && <p className="mt-1 text-muted">{avis.commentaire}</p>}
                    <p className="mt-1 text-xs text-muted">{formaterDate(avis.creeLe)}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  );
}