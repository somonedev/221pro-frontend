"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import ChampTexte, { type ChampTexteProps } from "@/components/auth/ChampTexte";

export default function ChampMotDePasse(props: Omit<ChampTexteProps, "type" | "droite">) {
  const [afficher, setAfficher] = useState(false);

  return (
    <ChampTexte
      {...props}
      type={afficher ? "text" : "password"}
      className="pr-12"
      droite={
        <button
          type="button"
          onClick={() => setAfficher((a) => !a)}
          aria-label={afficher ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          className="text-muted transition hover:text-navy"
        >
          {afficher ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      }
    />
  );
}