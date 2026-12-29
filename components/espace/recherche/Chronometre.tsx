"use client";

import { Timer } from "lucide-react";
import { useEffect, useState } from "react";

// « 00:42 » au début, puis « 1 h 05 min » ou « 3 j 4 h » pour les demandes anciennes.
export function formaterDuree(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const jours = Math.floor(s / 86400);
  const heures = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const deux = (n: number) => String(n).padStart(2, "0");
  if (jours > 0) return `${jours} j ${heures} h`;
  if (heures > 0) return `${heures} h ${deux(minutes)} min`;
  return `${deux(minutes)}:${deux(s % 60)}`;
}

export default function Chronometre({ depuis }: { depuis: string }) {
  const [maintenant, setMaintenant] = useState<number | null>(null);

  useEffect(() => {
    const actualiser = () => setMaintenant(Date.now());
    const premier = setTimeout(actualiser, 0);
    const minuteur = setInterval(actualiser, 1000);
    return () => {
      clearTimeout(premier);
      clearInterval(minuteur);
    };
  }, []);

  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
      <Timer className="h-4 w-4 text-accent" />
      <span className="text-white/70">Depuis</span>
      {/* role="timer" : les lecteurs d'écran ne l'annoncent pas chaque seconde */}
      <span role="timer" className="min-w-12 font-extrabold tabular-nums">
        {maintenant === null ? "…" : formaterDuree(maintenant - Date.parse(depuis))}
      </span>
    </p>
  );
}
