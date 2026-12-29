"use client";

import { motion } from "motion/react";
import { Moon, Zap } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { modifierDisponibilite } from "@/lib/api";
import type { PrestataireComplet } from "@/lib/types";

// L'interrupteur du prestataire : il décide s'il apparaît dans les recherches des clients.
export default function Disponibilite({ moi }: { moi: PrestataireComplet }) {
  const { actualiser } = useAuth();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const disponible = moi.disponible !== false;
  const Icone = disponible ? Zap : Moon;

  async function basculer() {
    setEnCours(true);
    setErreur(null);
    const resultat = await modifierDisponibilite(moi.id, !disponible);
    if ("erreur" in resultat) setErreur(resultat.erreur);
    else await actualiser();
    setEnCours(false);
  }

  return (
    <div
      className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 text-white transition-colors duration-500 ${
        disponible ? "bg-emerald-700" : "bg-navy-soft"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className="relative grid h-12 w-12 shrink-0 place-items-center">
          {disponible && <span className="absolute inset-0 animate-ping rounded-full bg-white/30 motion-reduce:hidden" />}
          <motion.span
            key={String(disponible)}
            initial={{ rotate: -90, scale: 0.4 }}
            animate={{ rotate: 0, scale: 1 }}
            className="relative grid h-12 w-12 place-items-center rounded-full bg-white/20"
          >
            <Icone className="h-6 w-6" />
          </motion.span>
        </span>
        <p className="min-w-0" role="status">
          <span className="block text-lg font-extrabold">
            {disponible ? "Vous êtes disponible" : "Vous êtes indisponible"}
          </span>
          <span className="block text-sm text-white/85">
            {disponible
              ? "Les clients vous voient et vous recevez leurs demandes."
              : "Vous n'apparaissez plus dans les recherches des clients."}
          </span>
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={disponible}
        aria-label="Disponible pour de nouvelles demandes"
        onClick={basculer}
        disabled={enCours}
        className={`flex h-10 w-20 shrink-0 items-center rounded-full p-1 transition-colors focus-visible:outline-4 focus-visible:outline-accent disabled:opacity-70 ${
          disponible ? "justify-end bg-white/35" : "justify-start bg-white/20"
        }`}
      >
        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className="h-8 w-8 rounded-full bg-white shadow-lg" />
      </button>
      {erreur && <p role="alert" className="w-full text-sm font-semibold">{erreur}</p>}
    </div>
  );
}
