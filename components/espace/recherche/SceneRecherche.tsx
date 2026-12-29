"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BadgeCheck, CheckCircle2, MapPin, Radar, RotateCcw, Star } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Avatar from "@/components/profil/Avatar";
import CarteRecherche from "@/components/espace/recherche/CarteRecherche";
import Chronometre, { formaterDuree } from "@/components/espace/recherche/Chronometre";
import CarteAcceptation from "@/components/espace/recherche/CarteAcceptation";
import MessagesAttente from "@/components/espace/recherche/MessagesAttente";
import { getNoteMoyenne, getPrestataires } from "@/lib/api";
import { positionQuartier } from "@/lib/quartiers";
import { classerResultats, type Resultat } from "@/lib/recherche";
import { LIBELLES_METIER, type Demande } from "@/lib/types";

const DUREE_BALAYAGE = 2800; // ms avant le premier résultat
const DELAI_PROFIL = 500; // ms entre deux profils

export default function SceneRecherche({ demande }: { demande: Demande }) {
  const reduit = useReducedMotion();
  const [tous, setTous] = useState<Resultat[] | null>(null);
  const [nombreVisible, setNombreVisible] = useState(0);
  const [essai, setEssai] = useState(0); // « Relancer » : on rejoue l'animation

  const [version, setVersion] = useState(0);

  // Un prestataire change sa disponibilité dans un autre onglet : la liste suit.
  useEffect(() => {
    function surChangement(evenement: StorageEvent) {
      if (evenement.key?.endsWith(".utilisateurs")) setVersion((v) => v + 1);
    }
    window.addEventListener("storage", surChangement);
    return () => window.removeEventListener("storage", surChangement);
  }, []);

  const { metier, quartier, prestataireId } = demande;
  const accepte = prestataireId !== null;
  const centre = positionQuartier(quartier);
  const scene = useRef<HTMLElement>(null);

  // La scène vient d'elle-même sous les yeux du client.
  useEffect(() => {
    scene.current?.scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "start" });
  }, [reduit, accepte]);

  const dateAcceptation = demande.historique.find((e) => e.statut === "acceptee")?.date;

  useEffect(() => {
    let annule = false;
    async function chercher() {
      const prestataires = await getPrestataires({
        metier,
        disponiblesSeulement: true,
        toujoursInclure: prestataireId,
      });
      const avecNotes = await Promise.all(
        prestataires.map(async (prestataire) => ({
          prestataire,
          note: await getNoteMoyenne(prestataire.id),
        })),
      );
      if (!annule) setTous(classerResultats(avecNotes, quartier));
    }
    void chercher();
    return () => {
      annule = true;
    };
  }, [metier, quartier, prestataireId, version]);

  // Les profils « arrivent » un par un après le balayage.
  const total = tous?.length ?? 0;
  useEffect(() => {
    if (reduit || accepte || nombreVisible >= total) return;
    const delai = nombreVisible === 0 ? DUREE_BALAYAGE : DELAI_PROFIL;
    const minuteur = setTimeout(() => setNombreVisible((n) => n + 1), delai);
    return () => clearTimeout(minuteur);
  }, [nombreVisible, total, reduit, accepte, essai]);

  const visibles = useMemo(
    () => (reduit || accepte ? (tous ?? []) : (tous ?? []).slice(0, nombreVisible)),
    [tous, nombreVisible, reduit, accepte],
  );
  const points = useMemo(
    () =>
      visibles.map((r) => ({
        id: r.prestataire.id,
        nom: r.prestataire.nom,
        photo: r.prestataire.photo,
        quartier: r.prestataire.quartier,
        position: r.position,
        memeQuartier: r.memeQuartier,
        ton: r.prestataire.profilVerifie ? ("verifie" as const) : ("neutre" as const),
      })),
    [visibles],
  );
  const balayage = !accepte && (tous === null || visibles.length < total);
  const choisi = tous?.find((r) => r.prestataire.id === prestataireId);
  const proches = visibles.filter((r) => r.memeQuartier).length;

  const titre = accepte
    ? `${choisi?.prestataire.nom ?? "Un prestataire"} a accepté votre demande !`
    : balayage
      ? visibles.length === 0
        ? `Recherche autour de ${quartier}…`
        : "Des professionnels apparaissent…"
      : total === 0
        ? "Aucun prestataire disponible pour le moment"
        : "En attente d'une acceptation";

  return (
    <section ref={scene} className="scroll-mt-36 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
      <div className={`flex flex-wrap items-center justify-between gap-4 p-5 text-white sm:p-6 ${accepte ? "bg-emerald-700" : "bg-navy"}`}>
        <div className="flex items-center gap-4" role="status">
          <span className="relative grid h-12 w-12 shrink-0 place-items-center">
            {!accepte && <span className="absolute inset-0 animate-ping rounded-full bg-sky/40 motion-reduce:hidden" />}
            <span className="relative grid h-12 w-12 place-items-center rounded-full bg-white/15">
              {accepte ? <CheckCircle2 className="h-6 w-6" /> : <Radar className="h-6 w-6" />}
            </span>
          </span>
          <div>
            <h2 className="text-lg font-extrabold sm:text-xl">{titre}</h2>
            <p className="text-sm text-white/75">
              {accepte
                ? dateAcceptation && Date.parse(dateAcceptation) - Date.parse(demande.creeLe) < 86_400_000
                  ? `Réponse obtenue en ${formaterDuree(Date.parse(dateAcceptation) - Date.parse(demande.creeLe))}.`
                  : "Votre demande est prise en charge."
                : `${visibles.length} trouvé${visibles.length > 1 ? "s" : ""} · ${proches} à ${quartier} · ${LIBELLES_METIER[metier]}`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
        {!accepte && <Chronometre depuis={demande.creeLe} />}
        {!accepte && !balayage && total > 0 && !reduit && (
          <button
            onClick={() => {
              setNombreVisible(0);
              setEssai((e) => e + 1);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" /> Revoir la recherche
          </button>
        )}
        </div>
      </div>

      {!accepte && !balayage && total > 0 && <MessagesAttente nombre={total} quartier={quartier} />}

      <div className="grid lg:grid-cols-[1.6fr_1fr]">
        <div>
          <CarteRecherche centre={centre} points={points} balayage={balayage} choisiId={prestataireId} />
          <p className="px-5 py-2 text-xs text-muted">
            {centre
              ? "Positions approximatives, par quartier (démonstration)."
              : `Le quartier « ${quartier} » n'est pas encore placé sur la carte.`}
          </p>
        </div>

        {accepte && choisi ? (
          <CarteAcceptation demande={demande} resultat={choisi} />
        ) : (
        <ul className="max-h-[30rem] space-y-3 overflow-y-auto border-t border-line p-4 lg:border-l lg:border-t-0">
          {visibles.length === 0 &&
            balayage &&
            [0, 1, 2].map((i) => <li key={i} className="h-20 animate-pulse rounded-2xl bg-mist motion-reduce:animate-none" />)}
          <AnimatePresence initial={false}>
            {visibles.map(({ prestataire, note, memeQuartier }) => (
              <motion.li
                key={prestataire.id}
                layout
                initial={{ opacity: 0, x: 32, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className={`flex gap-3 rounded-2xl border p-3 ${memeQuartier ? "border-accent bg-accent/10" : "border-line"}`}
              >
                <Avatar nom={prestataire.nom} photo={prestataire.photo} fond={prestataire.profilVerifie ? "bg-ocean" : "bg-muted"} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 font-bold">
                    {prestataire.nom}
                    {prestataire.profilVerifie && <BadgeCheck className="h-4 w-4 text-ocean" aria-label="Profil vérifié" />}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {prestataire.quartier}
                    </span>
                    {note.moyenne !== null ? (
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                        {note.moyenne.toLocaleString("fr-FR")} ({note.nombre})
                      </span>
                    ) : (
                      <span>Pas encore d&apos;avis</span>
                    )}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ocean">
                    {prestataire.profilVerifie ? "Profil vérifié" : "Non vérifié"}
                    {memeQuartier && " · Dans votre quartier"}
                  </p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        )}
      </div>
    </section>
  );
}
