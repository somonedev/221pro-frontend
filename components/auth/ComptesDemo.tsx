"use client";

import { BadgeCheck, ShieldCheck, User, Wrench } from "lucide-react";
import { useState } from "react";
import Avatar from "@/components/profil/Avatar";
import type { CompteDemo } from "@/lib/api";
import { LIBELLES_METIER, METIERS, type Metier } from "@/lib/types";

interface Props {
  comptes: CompteDemo[];
  desactive: boolean;
  onChoisir: (email: string) => void;
}

const classeTitre = "flex items-center gap-2 text-sm font-bold";

export default function ComptesDemo({ comptes, desactive, onChoisir }: Props) {
  const [metier, setMetier] = useState<Metier>("plomberie");

  const admins = comptes.filter((c) => c.role === "admin");
  const clients = comptes.filter((c) => c.role === "client");
  // Vérifiés en premier.
  const prestataires = comptes
    .filter((c) => c.role === "prestataire" && c.metier === metier)
    .sort((a, b) => Number(b.verifie) - Number(a.verifie));

  const bouton = (compte: CompteDemo) => (
    <li key={compte.email}>
      <button
        type="button"
        disabled={desactive}
        onClick={() => onChoisir(compte.email)}
        className="flex h-full w-full items-center gap-3 rounded-xl border border-line bg-white px-3 py-3 text-left transition hover:border-sky hover:shadow-md disabled:opacity-60"
      >
        <Avatar nom={compte.nom} photo={compte.photo} />
        <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          {compte.nom}
          {compte.verifie && <BadgeCheck className="h-4 w-4 shrink-0 text-ocean" aria-label="Profil vérifié" />}
        </span>
        <span className="block text-xs text-muted">{compte.quartier}</span>
        </span>
      </button>
    </li>
  );

  return (
    <div className="mt-8 space-y-4">
      <p className="text-xs font-bold uppercase tracking-widest text-ocean">Comptes de démonstration</p>

      <section className="rounded-2xl border border-line bg-white/60 p-4">
        <h2 className={classeTitre}><ShieldCheck className="h-4 w-4 text-ocean" /> Administrateur</h2>
        <ul className="mt-3 grid gap-2">{admins.map(bouton)}</ul>
      </section>

      <section className="rounded-2xl border border-line bg-white/60 p-4">
        <h2 className={classeTitre}><User className="h-4 w-4 text-ocean" /> Clients ({clients.length})</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">{clients.map(bouton)}</ul>
      </section>

      <section className="rounded-2xl border border-line bg-white/60 p-4">
        <h2 className={classeTitre}><Wrench className="h-4 w-4 text-ocean" /> Prestataires</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {METIERS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={metier === m}
              onClick={() => setMetier(m)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                metier === m ? "border-navy bg-navy text-white" : "border-line bg-white text-muted hover:border-sky"
              }`}
            >
              {LIBELLES_METIER[m]}
            </button>
          ))}
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">{prestataires.map(bouton)}</ul>
      </section>
    </div>
  );
}
