import { Snowflake, Wrench, Zap, Droplets, type LucideIcon } from "lucide-react";
import type { Metier } from "@/lib/types";

// L'identité visuelle de chaque métier sur la page « Nouvelle demande ».
export const THEMES: Record<
  Metier,
  { icone: LucideIcon; degrade: string; accroche: string; particule: string; mouvement: string; exemple: string }
> = {
  plomberie: {
    icone: Droplets,
    degrade: "from-sky-500 to-blue-700",
    accroche: "Fuites et canalisations",
    particule: "💧",
    mouvement: "tombe",
    exemple: "Ex. : Fuite sous l'évier de la cuisine",
  },
  electricite: {
    icone: Zap,
    degrade: "from-amber-400 to-orange-600",
    accroche: "Courant et installations",
    particule: "⚡",
    mouvement: "eclair",
    exemple: "Ex. : Coupure de courant dans le salon",
  },
  climatisation: {
    icone: Snowflake,
    degrade: "from-cyan-400 to-teal-600",
    accroche: "Fraîcheur et entretien",
    particule: "❄",
    mouvement: "neige",
    exemple: "Ex. : Climatiseur qui ne refroidit plus",
  },
  reparation: {
    icone: Wrench,
    degrade: "from-violet-500 to-indigo-700",
    accroche: "Électroménager à domicile",
    particule: "⚙",
    mouvement: "tourne",
    exemple: "Ex. : Machine à laver qui ne vidange plus",
  },
};
