"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { THEMES } from "@/components/espace/demande/themes";
import Avatar from "@/components/profil/Avatar";
import { getPrestataires } from "@/lib/api";
import { cleQuartier } from "@/lib/quartiers";
import type { Metier, Prestataire } from "@/lib/types";

// Dès que le métier est choisi, le client voit qui pourra répondre (chiffres réels de la démo).
export default function ApercuPrestataires({ metier, quartier }: { metier: Metier; quartier: string }) {
  const [liste, setListe] = useState<{ metier: Metier; prestataires: Prestataire[] } | null>(null);

  useEffect(() => {
    let annule = false;
    void getPrestataires({ metier, disponiblesSeulement: true }).then((prestataires) => {
      if (!annule) setListe({ metier, prestataires });
    });
    return () => {
      annule = true;
    };
  }, [metier]);

  const prets = liste?.metier === metier ? liste.prestataires : null;
  const ici = (p: Prestataire) => cleQuartier(p.quartier) === cleQuartier(quartier);
  const tries = [...(prets ?? [])].sort(
    (a, b) => Number(b.profilVerifie) - Number(a.profilVerifie) || Number(ici(b)) - Number(ici(a)),
  );
  const proches = tries.filter(ici).length;

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden" role="status">
      <div className={`mt-4 flex min-h-20 flex-wrap items-center gap-4 rounded-2xl bg-linear-to-r p-4 text-white ${THEMES[metier].degrade}`}>
        {prets === null ? (
          <p className="animate-pulse text-sm font-semibold">Recherche des professionnels…</p>
        ) : (
          <>
            <ul className="flex -space-x-3" aria-hidden>
              <AnimatePresence>
                {tries.slice(0, 5).map((p, i) => (
                  <motion.li
                    key={p.id}
                    initial={{ opacity: 0, x: 30, scale: 0 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ delay: i * 0.1, type: "spring" }}
                    className="rounded-full ring-2 ring-white"
                  >
                    <Avatar nom={p.nom} photo={p.photo} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <p className="min-w-40 flex-1">
              <span className="block font-extrabold">
                {tries.length === 0
                  ? "Aucun professionnel disponible pour le moment"
                  : `${tries.length} professionnel${tries.length > 1 ? "s disponibles" : " disponible"}`}
              </span>
              <span className="block text-sm text-white/85">
                {proches > 0 ? `dont ${proches} à ${quartier}` : "Décrivez votre besoin pour les solliciter."}
              </span>
            </p>
          </>
        )}
      </div>
    </motion.div>
  );
}
