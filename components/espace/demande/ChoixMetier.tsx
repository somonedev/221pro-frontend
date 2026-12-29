"use client";

import { motion } from "motion/react";
import { Check } from "lucide-react";
import { THEMES } from "@/components/espace/demande/themes";
import { LIBELLES_METIER, METIERS, type Metier } from "@/lib/types";

interface Props {
  valeur: Metier | null;
  onChoisir: (metier: Metier) => void;
}

export default function ChoixMetier({ valeur, onChoisir }: Props) {
  return (
    <div className="mt-3 grid gap-4 sm:grid-cols-2">
      {METIERS.map((m, index) => {
        const { icone: Icone, degrade, accroche, particule, mouvement } = THEMES[m];
        const actif = valeur === m;
        return (
          <motion.label
            key={m}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: valeur && !actif ? 0.65 : 1, y: 0, scale: actif ? 1.03 : 1 }}
            whileHover={{ y: -6, opacity: 1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: valeur ? 0 : index * 0.08 }}
            className={`carte-metier group relative block min-h-36 cursor-pointer overflow-hidden rounded-3xl border-2 p-5 focus-within:ring-4 focus-within:ring-sky/60 ${
              actif ? `carte-active border-transparent bg-linear-to-br text-white shadow-xl ${degrade}` : "border-line bg-white hover:shadow-lg"
            }`}
          >
            <input
              id={index === 0 ? "metier" : undefined}
              type="radio"
              name="metier"
              value={m}
              checked={actif}
              onChange={() => onChoisir(m)}
              className="sr-only"
            />
            {/* Gouttes, éclairs, flocons ou engrenages : au survol et quand la carte est choisie. */}
            <span aria-hidden className={`particules particules-${mouvement}`}>
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} style={{ left: `${6 + i * 12}%`, animationDelay: `${(i % 4) * 0.35 + i * 0.07}s` }}>
                  {particule}
                </span>
              ))}
            </span>
            <span
              className={`relative grid h-14 w-14 place-items-center rounded-2xl transition group-hover:rotate-6 group-hover:scale-110 ${
                actif ? "bg-white/25" : `bg-linear-to-br text-white ${degrade}`
              }`}
            >
              <Icone className="h-7 w-7" />
            </span>
            <span className="relative mt-4 block text-lg font-extrabold">{LIBELLES_METIER[m]}</span>
            <span className={`relative block text-sm ${actif ? "text-white/85" : "text-muted"}`}>{accroche}</span>
            {actif && (
              <motion.span
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 15 }}
                className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white text-navy"
              >
                <Check className="h-5 w-5" strokeWidth={3} />
              </motion.span>
            )}
          </motion.label>
        );
      })}
    </div>
  );
}
