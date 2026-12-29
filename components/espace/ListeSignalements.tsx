"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import Avatar from "@/components/profil/Avatar";
import { useMoi } from "@/components/espace/GardeSession";
import { getProfilPublic, getSignalements, traiterSignalement } from "@/lib/api";
import { formaterDateHeure } from "@/lib/format";
import { LIBELLES_ROLE, type ProfilPublic, type Signalement } from "@/lib/types";

type Onglet = "ouverts" | "traites";

interface Donnees {
  signalements: Signalement[];
  profils: Map<string, ProfilPublic | null>;
}

function Personne({ profil }: { profil: ProfilPublic | null | undefined }) {
  if (!profil) return <span className="text-muted">Compte supprimé</span>;
  return (
    <span className="inline-flex items-center gap-2">
      <Avatar nom={profil.nom} photo={profil.photo} taille="h-8 w-8 text-xs" />
      <span className="font-semibold">{profil.nom}</span>
      <span className="text-muted">({LIBELLES_ROLE[profil.role].toLowerCase()})</span>
    </span>
  );
}

export default function ListeSignalements() {
  const router = useRouter();
  const moi = useMoi();
  const [donnees, setDonnees] = useState<Donnees | null>(null);
  const [onglet, setOnglet] = useState<Onglet>("ouverts");
  const [version, setVersion] = useState(0);
  const [occupe, setOccupe] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [coche, setCoche] = useState<string | null>(null); // signalement qui se referme

  // Cette page est réservée aux administrateurs.
  useEffect(() => {
    if (moi.role !== "admin") router.replace("/espace");
  }, [moi.role, router]);

  useEffect(() => {
    let annule = false;
    async function charger() {
      const signalements = await getSignalements(moi.id);
      const ids = [...new Set(signalements.flatMap((s) => [s.auteurId, s.utilisateurViseId]))];
      const resultats = await Promise.all(ids.map((id) => getProfilPublic(id)));
      const profils = new Map<string, ProfilPublic | null>(ids.map((id, i) => [id, resultats[i]]));
      if (!annule) setDonnees({ signalements, profils });
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [moi.id, version]);

  async function traiter(id: string) {
    setOccupe(id);
    setErreur(null);
    const resultat = await traiterSignalement(id, moi.id);
    setOccupe(null);
    if ("erreur" in resultat) {
      setErreur(resultat.erreur);
      return;
    }
    setCoche(id);
    await new Promise((r) => setTimeout(r, 900));
    setCoche(null);
    setVersion((v) => v + 1);
  }

  const ouverts = donnees?.signalements.filter((s) => s.statut === "ouvert") ?? [];
  const traites = donnees?.signalements.filter((s) => s.statut === "traite") ?? [];
  const affiches = onglet === "ouverts" ? ouverts : traites;

  const onglets: { valeur: Onglet; libelle: string; nombre: number }[] = [
    { valeur: "ouverts", libelle: "Ouverts", nombre: ouverts.length },
    { valeur: "traites", libelle: "Traités", nombre: traites.length },
  ];

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-ocean">Espace administrateur</p>
      <h1 className="mt-1 text-3xl font-extrabold">Signalements</h1>
      <p className="mt-2 text-muted">
        Les clients et les prestataires peuvent signaler la personne avec qui ils ont eu une mission.
      </p>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer les signalements">
        {onglets.map(({ valeur, libelle, nombre }) => (
          <button
            key={valeur}
            onClick={() => setOnglet(valeur)}
            aria-pressed={onglet === valeur}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              onglet === valeur
                ? "border-navy bg-navy text-white"
                : "border-line bg-white text-muted hover:border-sky"
            }`}
          >
            {libelle} ({donnees ? nombre : "–"})
          </button>
        ))}
      </div>

      {erreur && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {erreur}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {donnees === null && <p className="text-muted">Chargement des signalements…</p>}
        {donnees !== null && affiches.length === 0 && (
          <div className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">
            {onglet === "ouverts" ? (
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <ShieldCheck className="mx-auto h-14 w-14 text-emerald-500" />
                <p className="mt-3 text-lg font-extrabold text-navy">Tout est traité</p>
                <p>Aucun signalement n&apos;attend votre attention.</p>
              </motion.div>
            ) : (
              "Aucun signalement traité."
            )}
          </div>
        )}

        <AnimatePresence initial={false}>
        {affiches.map((signalement) => (
          <motion.article
            key={signalement.id}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, height: 0, paddingTop: 0, paddingBottom: 0 }}
            className="relative overflow-hidden rounded-3xl border border-line bg-white p-6"
          >
            {coche === signalement.id && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-10 grid place-items-center bg-emerald-50/95">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }} className="flex items-center gap-3 text-lg font-extrabold text-emerald-700">
                  <CheckCircle2 className="h-10 w-10" /> Traité
                </motion.span>
              </motion.div>
            )}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <p className="flex flex-wrap items-center gap-2">
                <Personne profil={donnees?.profils.get(signalement.auteurId)} />
                <ArrowRight className="h-4 w-4 text-muted" aria-label="signale" />
                <Personne profil={donnees?.profils.get(signalement.utilisateurViseId)} />
              </p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
                  signalement.statut === "ouvert"
                    ? "bg-red-50 text-red-600 ring-red-200"
                    : "bg-emerald-100 text-emerald-700 ring-emerald-300"
                }`}
              >
                {signalement.statut === "ouvert" ? "Ouvert" : "Traité"}
              </span>
            </div>
            <p className="mt-3 text-muted">{signalement.motif}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-muted">Signalé le {formaterDateHeure(signalement.creeLe)}</p>
              {signalement.statut === "ouvert" && (
                <button
                  onClick={() => traiter(signalement.id)}
                  disabled={occupe === signalement.id}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-navy shadow-lg shadow-accent/20 transition hover:brightness-110 disabled:opacity-60"
                >
                  {occupe === signalement.id && <Loader2 className="h-4 w-4 animate-spin" />}
                  Marquer comme traité
                </button>
              )}
            </div>
          </motion.article>
        ))}
        </AnimatePresence>
      </div>
    </div>
  );
}