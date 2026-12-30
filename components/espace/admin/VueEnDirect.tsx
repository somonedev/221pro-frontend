"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, ClipboardList, Flag, Handshake, Star, Wrench } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Avatar from "@/components/profil/Avatar";
import CarteRecherche, { type PointCarte } from "@/components/espace/recherche/CarteRecherche";
import { formaterDuree } from "@/components/espace/recherche/Chronometre";
import { getAvisDuPrestataire, getProfilPublic, getSignalements } from "@/lib/api";
import { positionQuartier } from "@/lib/quartiers";
import type { Avis, Demande, Signalement } from "@/lib/types";

const TONS = { en_attente: "attente", acceptee: "verifie", en_cours: "verifie", terminee: "terminee" } as const;

const LEGENDE = [
  ["bg-red-600", "Urgente sans réponse"],
  ["bg-amber-500", "En attente"],
  ["bg-ocean", "Acceptée ou en cours"],
  ["bg-emerald-700", "Terminée"],
];

const ICONES = {
  publication: [ClipboardList, "bg-amber-100 text-amber-700", "Publication"],
  acceptation: [Handshake, "bg-sky/20 text-ocean", "Acceptation"],
  intervention: [Wrench, "bg-sky/20 text-ocean", "Intervention"],
  cloture: [CheckCircle2, "bg-emerald-100 text-emerald-700", "Mission terminée"],
  avis: [Star, "bg-accent/20 text-amber-700", "Avis"],
  signalement: [Flag, "bg-red-50 text-red-600", "Signalement"],
} as const;

interface Evenement {
  id: string;
  type: keyof typeof ICONES;
  date: string;
  texte: string;
  lien: string;
  acteur: string; // la personne qui a fait l'action
}

interface Complements {
  noms: Record<string, string>;
  photos: Record<string, string | undefined>;
  avis: Avis[];
  signalements: Signalement[];
}

export default function VueEnDirect({ adminId, demandes }: { adminId: string; demandes: Demande[] }) {
  const router = useRouter();
  const [infos, setInfos] = useState<Complements | null>(null);
  const [maintenant, setMaintenant] = useState<number | null>(null);

  useEffect(() => {
    let annule = false;
    async function charger() {
      const signalements = await getSignalements(adminId);
      const prestataires = [...new Set(demandes.flatMap((d) => (d.prestataireId ? [d.prestataireId] : [])))];
      const avis = (await Promise.all(prestataires.map(getAvisDuPrestataire))).flat();
      const ids = [
        ...new Set([
          ...demandes.map((d) => d.clientId),
          ...prestataires,
          ...signalements.flatMap((s) => [s.auteurId, s.utilisateurViseId]),
        ]),
      ];
      const profils = await Promise.all(ids.map(getProfilPublic));
      const noms = Object.fromEntries(profils.flatMap((p) => (p ? [[p.id, p.nom]] : [])));
      const photos = Object.fromEntries(profils.flatMap((p) => (p ? [[p.id, p.photo]] : [])));
      if (!annule) setInfos({ noms, photos, avis, signalements });
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [adminId, demandes]);

  useEffect(() => {
    const premier = setTimeout(() => setMaintenant(Date.now()), 0);
    const minuteur = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => {
      clearTimeout(premier);
      clearInterval(minuteur);
    };
  }, []);

  const points = useMemo<PointCarte[]>(
    () =>
      demandes.map((d) => ({
        id: d.id,
        nom: infos?.noms[d.clientId] ?? "Client",
        photo: infos?.photos[d.clientId],
        quartier: d.quartier,
        position: positionQuartier(d.quartier),
        memeQuartier: false,
        ton: d.urgente && d.statut === "en_attente" ? "urgent" : TONS[d.statut],
      })),
    [demandes, infos],
  );

  const evenements = useMemo(() => {
    if (!infos) return [];
    const nom = (id: string | null) => (id && infos.noms[id]) || "Quelqu'un";
    const liste: Evenement[] = [];
    for (const d of demandes) {
      for (const etape of d.historique) {
        const commun = { id: `${d.id}-${etape.statut}`, date: etape.date, lien: `/espace/demandes/${d.id}` };
        if (etape.statut === "en_attente") {
          liste.push({ ...commun, type: "publication", acteur: d.clientId, texte: `${nom(d.clientId)} a publié « ${d.titre} »` });
        } else if (etape.statut === "acceptee") {
          liste.push({ ...commun, type: "acceptation", acteur: d.prestataireId ?? "", texte: `${nom(d.prestataireId)} a accepté la demande de ${nom(d.clientId)}` });
        } else if (etape.statut === "en_cours") {
          liste.push({ ...commun, type: "intervention", acteur: d.prestataireId ?? "", texte: `${nom(d.prestataireId)} intervient chez ${nom(d.clientId)}` });
        } else {
          liste.push({ ...commun, type: "cloture", acteur: d.clientId, texte: `${nom(d.clientId)} a validé la fin de « ${d.titre} »` });
        }
      }
    }
    for (const a of infos.avis) {
      liste.push({ id: a.id, type: "avis", acteur: a.auteurId, date: a.creeLe, lien: `/espace/demandes/${a.demandeId}`, texte: `${nom(a.auteurId)} a noté ${nom(a.prestataireId)} ${a.note}/5` });
    }
    for (const s of infos.signalements) {
      liste.push({ id: s.id, type: "signalement", acteur: s.auteurId, date: s.creeLe, lien: "/espace/signalements", texte: `${nom(s.auteurId)} a signalé ${nom(s.utilisateurViseId)}` });
    }
    return liste.sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 12);
  }, [demandes, infos]);

  // Les plus anciennes d'abord : ce sont elles qui attendent le plus.
  const urgentes = demandes
    .filter((d) => d.urgente && d.statut === "en_attente")
    .sort((a, b) => Date.parse(a.creeLe) - Date.parse(b.creeLe));
  const attente = (date: string) => (maintenant === null ? "…" : formaterDuree(maintenant - Date.parse(date)));

  // Dans le fil, « il y a 5 min » se lit mieux qu'un chronomètre.
  const ilYA = (date: string) => {
    if (maintenant === null) return "…";
    const ms = maintenant - Date.parse(date);
    if (ms < 60_000) return "à l'instant";
    return ms < 3_600_000 ? `il y a ${Math.floor(ms / 60_000)} min` : `il y a ${formaterDuree(ms)}`;
  };

  return (
    <div className="space-y-4">
      {urgentes.length > 0 && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-5">
          <p className="flex items-center gap-2 font-extrabold text-red-700">
            <AlertTriangle className="h-5 w-5 animate-pulse motion-reduce:animate-none" />
            {urgentes.length} demande{urgentes.length > 1 ? "s" : ""} urgente{urgentes.length > 1 ? "s" : ""} sans réponse
          </p>
          <ul className="mt-3 flex gap-3 overflow-x-auto pb-1">
            {urgentes.map((d) => (
              <li key={d.id} className="shrink-0">
                <Link href={`/espace/demandes/${d.id}`} className="block rounded-2xl border border-red-200 bg-white px-4 py-3 transition hover:-translate-y-0.5 hover:shadow-md">
                  <span className="block text-sm font-bold">{d.titre}</span>
                  <span className="text-xs text-muted">
                    {d.quartier} · attend depuis <span className="font-bold tabular-nums text-red-600">{attente(d.creeLe)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid overflow-hidden rounded-3xl border border-line bg-white shadow-sm lg:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="flex items-center gap-3 bg-navy px-5 py-4 font-extrabold text-white">
            <span className="relative flex h-3 w-3">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 motion-reduce:hidden" />
              <span className="relative h-3 w-3 rounded-full bg-emerald-400" />
            </span>
            Dakar en direct
          </p>
          <CarteRecherche centre={null} points={points} balayage={false} choisiId={null} onChoisir={(id) => router.push(`/espace/demandes/${id}`)} />
          <ul className="flex flex-wrap gap-x-4 gap-y-1 px-5 py-3 text-xs text-muted">
            {LEGENDE.map(([couleur, libelle]) => (
              <li key={libelle} className="inline-flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${couleur}`} /> {libelle}
              </li>
            ))}
            <li>Positions approximatives.</li>
          </ul>
        </div>

        <div className="border-t border-line lg:border-l lg:border-t-0">
          <p className="border-b border-line px-5 py-4 font-extrabold">Activité récente</p>
          {/* Légende des pastilles : elle reste visible pendant que la liste défile. */}
          <ul aria-label="Légende des activités" className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-line px-5 py-3 text-xs font-medium text-muted sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-[auto_auto_auto] xl:justify-between">
            {Object.values(ICONES).map(([Icone, couleur, libelle]) => (
              <li key={libelle} className="flex items-center gap-2">
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${couleur}`} aria-hidden>
                  <Icone className="h-3.5 w-3.5" />
                </span>
                {libelle}
              </li>
            ))}
          </ul>
          <ul className="max-h-98 space-y-1 overflow-y-auto p-3">
            <AnimatePresence initial={false}>
              {evenements.map((e) => {
                const [Icone, couleur, libelle] = ICONES[e.type];
                return (
                  <motion.li key={e.id} layout initial={{ opacity: 0, y: -16, backgroundColor: "#fde68a" }} animate={{ opacity: 1, y: 0, backgroundColor: "#ffffff" }} transition={{ backgroundColor: { duration: 2.5 } }} className="rounded-2xl">
                    <Link href={e.lien} className="flex gap-3 rounded-2xl p-2 transition hover:bg-mist">
                      {/* La photo de la personne, avec en pastille le type d'action. */}
                      <span className="relative h-11 w-11 shrink-0">
                        <Avatar nom={infos?.noms[e.acteur] ?? "?"} photo={infos?.photos[e.acteur]} />
                        <span title={libelle} className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5">
                          <span className={`grid h-5 w-5 place-items-center rounded-full ${couleur}`}>
                            <Icone className="h-3 w-3" aria-label={libelle} />
                          </span>
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{e.texte}</span>
                        <span className="text-xs text-muted">{ilYA(e.date)}</span>
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </div>
  );
}
