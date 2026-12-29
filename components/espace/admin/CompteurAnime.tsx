"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// Le chiffre « monte » jusqu'à sa valeur, et glisse vers la nouvelle quand elle change.
export default function CompteurAnime({ valeur }: { valeur: number }) {
  const reduit = useReducedMotion();
  const [affiche, setAffiche] = useState(0);
  const depart = useRef(0);

  useEffect(() => {
    const controle = animate(depart.current, valeur, {
      duration: reduit ? 0 : 1,
      ease: "easeOut",
      onUpdate: (v) => {
        depart.current = v;
        setAffiche(Math.round(v));
      },
    });
    return () => controle.stop();
  }, [valeur, reduit]);

  return <span className="tabular-nums">{affiche}</span>;
}
