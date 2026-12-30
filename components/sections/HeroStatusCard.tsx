"use client";

import { AnimatePresence, motion } from "motion/react";
import { MapPin, Star } from "lucide-react";
import { THEMES } from "@/components/espace/demande/themes";
import { LIBELLES_METIER, type Metier } from "@/lib/types";

const pannes: Record<Metier, { titre: string; signale: string; pro: string }> = {
  plomberie: { titre: "Fuite d'eau urgente", signale: "Fuite signalée depuis Dakar", pro: "Un plombier" },
  electricite: { titre: "Panne de courant", signale: "Coupure signalée depuis Dakar", pro: "Un électricien" },
  climatisation: { titre: "Climatiseur en panne", signale: "Panne signalée depuis Dakar", pro: "Un frigoriste" },
  reparation: { titre: "Machine à laver bloquée", signale: "Panne signalée depuis Dakar", pro: "Un réparateur" },
};

const etapes = (metier: Metier) => [
  { status: "En attente", label: "Demande publiée", detail: pannes[metier].signale },
  { status: "Acceptée", label: "Prise en charge", detail: `${pannes[metier].pro} disponible accepte` },
  { status: "En cours", label: "Intervention", detail: "Le technicien est sur place" },
  { status: "Terminée", label: "Clôture & avis", detail: "Mission validée, avis vérifié" },
];

const badgeStyles = [
  "bg-accent/15 text-accent",
  "bg-sky/20 text-sky",
  "bg-sky/20 text-sky",
  "bg-emerald-400/15 text-emerald-300",
];

// Le métier et l'étape viennent du haut de page, pour que la carte suive le titre.
export default function HeroStatusCard({ metier, active }: { metier: Metier; active: number }) {
  const steps = etapes(metier);
  const step = steps[active];
  const Icone = THEMES[metier].icone;

  return (
    <div className="relative rounded-2xl border border-white/10 bg-navy/90 p-5 text-white shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-ocean/60">
            <Icone className="h-5 w-5 text-sky" />
          </span>
          <div>
            <p className="text-sm font-bold">{pannes[metier].titre}</p>
            <p className="flex items-center gap-1 text-xs text-white/60">
              <MapPin className="h-3 w-3" /> {LIBELLES_METIER[metier]} · Dakar
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.span
            key={step.status}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${badgeStyles[active]}`}
          >
            {step.status}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Barre en 4 segments : un par statut */}
      <div className="mt-4 flex gap-1.5">
        {steps.map((s, i) => (
          <span
            key={s.status}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
              i < active ? "bg-sky" : i === active ? "bg-accent" : "bg-white/10"
            }`}
          />
        ))}
      </div>

      <div className="mt-4 min-h-[2.75rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${metier}-${active}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <p className="text-sm font-semibold">{step.label}</p>
            <p className="text-sm text-white/60">{step.detail}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {active === steps.length - 1 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-4 right-5 flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-bold text-navy shadow-lg"
          >
            <Star className="h-3.5 w-3.5 fill-navy" /> Avis vérifié
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}