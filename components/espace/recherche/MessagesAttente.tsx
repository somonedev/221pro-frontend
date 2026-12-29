"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

// Des messages qui se relaient pendant l'attente. Ils ne disent que des choses vraies.
export default function MessagesAttente({ nombre, quartier }: { nombre: number; quartier: string }) {
  const reduit = useReducedMotion();
  const [index, setIndex] = useState(0);
  const messages = [
    `Votre demande est visible par ${nombre} professionnel${nombre > 1 ? "s" : ""}.`,
    `Les profils vérifiés et proches de ${quartier} sont affichés en tête.`,
    "Vous pouvez quitter cette page : votre demande reste publiée.",
    "Les coordonnées s'affichent dès qu'un prestataire accepte.",
  ];

  useEffect(() => {
    if (reduit) return;
    const minuteur = setInterval(() => setIndex((i) => i + 1), 4000);
    return () => clearInterval(minuteur);
  }, [reduit]);

  return (
    <div className="border-b border-line bg-sky/10">
      <div className="h-1 overflow-hidden bg-sky/20">
        <div className="barre-attente h-full w-1/3 rounded-full bg-accent" />
      </div>
      <div className="flex min-h-12 items-center justify-center gap-3 px-5 py-2 text-center text-sm font-semibold text-ocean">
        <span className="flex gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-ocean motion-reduce:animate-none" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </span>
        <AnimatePresence mode="wait">
          <motion.p key={index % messages.length} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {messages[index % messages.length]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
