"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock, Loader2, MapPin, Phone, Radar, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Avatar from "@/components/profil/Avatar";
import CarteRecherche from "@/components/espace/recherche/CarteRecherche";
import { formaterDuree } from "@/components/espace/recherche/Chronometre";
import { avancerStatut, getContactAutrePartie, getProfilPublic } from "@/lib/api";
import { cleQuartier, distanceKm, positionQuartier } from "@/lib/quartiers";
import { LIBELLES_METIER, type Contact, type Demande, type Utilisateur } from "@/lib/types";

type Moi = Extract<Utilisateur, { role: "prestataire" }>;

interface Props {
  moi: Moi;
  demandes: Demande[]; // demandes disponibles pour ce prestataire
  onAcceptee: () => void;
}

interface Succes {
  demande: Demande;
  client: string;
  contact: Contact | null;
}

const DUREE_BALAYAGE = 2400;
const DELAI_DEMANDE = 500;

export default function RechercheDemandes({ moi, demandes, onAcceptee }: Props) {
  const reduit = useReducedMotion();
  const router = useRouter();
  const [noms, setNoms] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<Record<string, string | undefined>>({});
  const [nombreVisible, setNombreVisible] = useState(0);
  const [succes, setSucces] = useState<Succes | null>(null);
  const [enCours, setEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [maintenant, setMaintenant] = useState<number | null>(null);
  // Demandes présentes à l'ouverture : toute autre est signalée « Nouvelle ».
  const [initiales] = useState(() => new Set(demandes.map((d) => d.id)));
  const centre = positionQuartier(moi.quartier);

  // Les plus proches d'abord ; à distance égale, les urgentes puis les plus récentes.
  const triees = useMemo(() => {
    const depart = positionQuartier(moi.quartier);
    const km = (d: Demande) => {
      if (cleQuartier(d.quartier) === cleQuartier(moi.quartier)) return 0;
      const position = positionQuartier(d.quartier);
      return depart && position ? distanceKm(depart, position) : Number.MAX_SAFE_INTEGER;
    };
    return [...demandes].sort(
      (a, b) =>
        km(a) - km(b) ||
        Number(b.urgente) - Number(a.urgente) ||
        Date.parse(b.creeLe) - Date.parse(a.creeLe),
    );
  }, [demandes, moi.quartier]);

  useEffect(() => {
    let annule = false;
    void Promise.all(demandes.map((d) => getProfilPublic(d.clientId))).then((profils) => {
      if (annule) return;
      setNoms(Object.fromEntries(profils.flatMap((p) => (p ? [[p.id, p.nom]] : []))));
      setPhotos(Object.fromEntries(profils.flatMap((p) => (p ? [[p.id, p.photo]] : []))));
    });
    return () => {
      annule = true;
    };
  }, [demandes]);

  useEffect(() => {
    const premier = setTimeout(() => setMaintenant(Date.now()), 0);
    const minuteur = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => {
      clearTimeout(premier);
      clearInterval(minuteur);
    };
  }, []);

  useEffect(() => {
    if (reduit || nombreVisible >= triees.length) return;
    const delai = nombreVisible === 0 ? DUREE_BALAYAGE : DELAI_DEMANDE;
    const minuteur = setTimeout(() => setNombreVisible((n) => n + 1), delai);
    return () => clearTimeout(minuteur);
  }, [nombreVisible, triees.length, reduit]);

  const visibles = useMemo(
    () => (reduit ? triees : triees.slice(0, nombreVisible)),
    [triees, nombreVisible, reduit],
  );
  const balayage = visibles.length < triees.length;
  const proches = visibles.filter((d) => cleQuartier(d.quartier) === cleQuartier(moi.quartier)).length;

  const points = useMemo(
    () =>
      visibles.map((d) => ({
        id: d.id,
        nom: noms[d.clientId] ?? "Client",
        photo: photos[d.clientId],
        quartier: d.quartier,
        position: positionQuartier(d.quartier),
        memeQuartier: cleQuartier(d.quartier) === cleQuartier(moi.quartier),
        ton: d.urgente ? ("urgent" as const) : ("verifie" as const),
      })),
    [visibles, noms, photos, moi.quartier],
  );

  async function accepter(demande: Demande) {
    setEnCours(demande.id);
    setErreur(null);
    const resultat = await avancerStatut(demande.id, moi.id);
    setEnCours(null);
    if ("erreur" in resultat) {
      setErreur(resultat.erreur);
      return;
    }
    const contact = await getContactAutrePartie(demande.id, moi.id);
    setSucces({ demande: resultat.demande, client: noms[demande.clientId] ?? "le client", contact });
    onAcceptee();
  }

  const titre = balayage
    ? `Recherche autour de ${moi.quartier}…`
    : triees.length === 0
      ? "Vous êtes à l'écoute"
      : `${triees.length} demande${triees.length > 1 ? "s" : ""} à saisir`;

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-navy p-5 text-white sm:p-6">
        <div className="flex items-center gap-4" role="status">
          <span className="relative grid h-12 w-12 shrink-0 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-sky/40 motion-reduce:hidden" />
            <span className="relative grid h-12 w-12 place-items-center rounded-full bg-white/15">
              <Radar className="h-6 w-6" />
            </span>
          </span>
          <div>
            <p className="text-lg font-extrabold sm:text-xl">{titre}</p>
            <p className="text-sm text-white/75">
              {triees.length === 0 && !balayage
                ? "Les nouvelles demandes de vos métiers apparaîtront ici en direct."
                : `${visibles.length} trouvée${visibles.length > 1 ? "s" : ""} · ${proches} à ${moi.quartier}`}
            </p>
          </div>
        </div>
        {!balayage && triees.length > 0 && !reduit && (
          <button
            onClick={() => setNombreVisible(0)}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" /> Relancer la recherche
          </button>
        )}
      </div>

      {succes && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          className="flex flex-wrap items-center justify-between gap-4 bg-emerald-700 p-5 text-white"
        >
          <p className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 shrink-0" />
            <span>
              <span className="block font-extrabold">Mission décrochée avec {succes.client} !</span>
              <span className="block text-sm text-white/80">{succes.demande.titre} · {succes.demande.quartier}</span>
            </span>
          </p>
          <span className="flex flex-wrap items-center gap-3">
            {succes.contact && (
              <a
                href={`tel:${succes.contact.telephone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-navy"
              >
                <Phone className="h-4 w-4" /> {succes.contact.telephone}
              </a>
            )}
            <Link href={`/espace/demandes/${succes.demande.id}`} className="text-sm font-bold underline">
              Ouvrir la mission
            </Link>
          </span>
        </motion.div>
      )}
      {erreur && <p role="alert" className="bg-red-50 px-5 py-3 text-sm text-red-600">{erreur}</p>}

      <div className="grid lg:grid-cols-[1.3fr_1fr]">
        <div>
          <CarteRecherche centre={centre} points={points} balayage={balayage} choisiId={null} onChoisir={(id) => router.push(`/espace/demandes/${id}`)} />
          <p className="px-5 py-2 text-xs text-muted">
            {centre
              ? "Positions approximatives, par quartier (démonstration). En rouge : urgent. Touchez un marqueur pour ouvrir la demande."
              : `Le quartier « ${moi.quartier} » n'est pas encore placé sur la carte.`}
          </p>
        </div>

        <ul className="max-h-[30rem] space-y-3 overflow-y-auto border-t border-line p-4 lg:border-l lg:border-t-0">
          {triees.length === 0 && (
            <li className="p-6 text-center text-sm text-muted">Aucune demande disponible pour le moment.</li>
          )}
          {visibles.length === 0 &&
            balayage &&
            [0, 1, 2].map((i) => <li key={i} className="h-28 animate-pulse rounded-2xl bg-mist motion-reduce:animate-none" />)}
          <AnimatePresence initial={false}>
            {visibles.map((demande) => {
              const memeQuartier = cleQuartier(demande.quartier) === cleQuartier(moi.quartier);
              return (
                <motion.li
                  key={demande.id}
                  layout
                  initial={{ opacity: 0, x: 32, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -32 }}
                  className={`rounded-2xl border p-3 ${memeQuartier ? "border-accent bg-accent/10" : "border-line"}`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    {!initiales.has(demande.id) && (
                      <span className="animate-pulse rounded-full bg-emerald-600 px-2 py-0.5 text-white">Nouvelle !</span>
                    )}
                    {demande.urgente && (
                      <span className="inline-flex items-center gap-1 text-red-600">
                        <AlertTriangle className="h-3.5 w-3.5" /> Urgent
                      </span>
                    )}
                    {memeQuartier && <span className="text-ocean">Dans votre quartier</span>}
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <Avatar nom={noms[demande.clientId] ?? "Client"} photo={photos[demande.clientId]} />
                    <p className="font-bold">{demande.titre}</p>
                  </div>
                  <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {demande.quartier}
                    </span>
                    <span>{noms[demande.clientId]}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      {maintenant === null ? "…" : formaterDuree(maintenant - Date.parse(demande.creeLe))}
                    </span>
                  </p>
                  <p className="text-xs text-muted">{LIBELLES_METIER[demande.metier]}</p>
                  <div className="mt-3 flex items-center gap-4">
                    <button
                      onClick={() => accepter(demande)}
                      disabled={enCours !== null}
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-bold text-navy transition hover:scale-105 disabled:opacity-60"
                    >
                      {enCours === demande.id && <Loader2 className="h-4 w-4 animate-spin" />}
                      Accepter
                    </button>
                    <Link href={`/espace/demandes/${demande.id}`} className="text-sm font-semibold text-ocean hover:underline">
                      Voir le détail
                    </Link>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
