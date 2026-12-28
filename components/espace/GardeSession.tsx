"use client";

import { createContext, useContext } from "react";
import { useAuth } from "@/components/AuthProvider";
import type { Utilisateur } from "@/lib/types";

const MoiContext = createContext<Utilisateur | null>(null);

// À utiliser dans les pages de /espace : la personne connectée est forcément connue,
// car GardeSession n'affiche son contenu qu'une fois la session confirmée.
export function useMoi(): Utilisateur {
  const moi = useContext(MoiContext);
  if (!moi) throw new Error("useMoi doit être utilisé à l'intérieur de <GardeSession>.");
  return moi;
}

// À placer DANS chaque page de /espace (et non dans le layout) : le layout doit toujours
// afficher ses enfants pour que Next.js puisse valider la navigation instantanée.
export default function GardeSession({ children }: { children: React.ReactNode }) {
  const { utilisateur, pret } = useAuth();

  if (!pret || !utilisateur) {
    return <p className="text-muted">Chargement de votre espace…</p>;
  }
  return <MoiContext.Provider value={utilisateur}>{children}</MoiContext.Provider>;
}