"use client";

import { useState } from "react";
import { CheckCircle2, Flag, Loader2 } from "lucide-react";
import { classeChamp } from "@/components/auth/ChampTexte";
import { signalerUtilisateur } from "@/lib/api";
import { MOTIF_MAX, validerMotif } from "@/lib/formulaires";
import type { ProfilPublic } from "@/lib/types";

type Props = {
  auteurId: string;
  cible: ProfilPublic;
};

export default function FormulaireSignalement({ auteurId, cible }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  const libelle = cible.role === "prestataire" ? "ce prestataire" : "ce client";

  async function soumettre(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const erreurMotif = validerMotif(motif);
    if (erreurMotif) {
      setErreur(erreurMotif);
      return;
    }
    setEnCours(true);
    const resultat = await signalerUtilisateur({
      auteurId,
      utilisateurViseId: cible.id,
      motif,
    });
    setEnCours(false);
    if ("erreur" in resultat) {
      setErreur(resultat.erreur);
      return;
    }
    setErreur(null);
    setMotif("");
    setOuvert(false);
    setEnvoye(true);
  }

  if (envoye) {
    return (
      <p className="flex items-start gap-2 text-sm text-emerald-700" role="status">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        Merci, votre signalement a été transmis à l&apos;équipe AllôPro.
      </p>
    );
  }

  if (!ouvert) {
    return (
      <button
        onClick={() => setOuvert(true)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-red-600"
      >
        <Flag className="h-4 w-4" /> Signaler {libelle}
      </button>
    );
  }

  return (
    <form onSubmit={soumettre} noValidate className="space-y-3">
      <label htmlFor="motif-signalement" className="text-sm font-semibold">
        Que s&apos;est-il passé ?
      </label>
      <textarea
        id="motif-signalement"
        rows={3}
        value={motif}
        onChange={(e) => {
          setMotif(e.target.value);
          setErreur(null);
        }}
        aria-invalid={!!erreur}
        aria-describedby={erreur ? "motif-erreur" : undefined}
        placeholder="Décrivez le problème rencontré."
        className={classeChamp(erreur ?? undefined)}
      />
      <div className="flex justify-between gap-4 text-sm">
        {erreur ? (
          <p id="motif-erreur" role="alert" className="text-red-600">
            {erreur}
          </p>
        ) : (
          <span />
        )}
        <span className="text-muted">
          {motif.length}/{MOTIF_MAX}
        </span>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={enCours}
          className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2 text-sm font-bold text-white transition hover:bg-navy-soft disabled:opacity-60"
        >
          {enCours && <Loader2 className="h-4 w-4 animate-spin" />}
          Envoyer le signalement
        </button>
        <button
          type="button"
          onClick={() => {
            setOuvert(false);
            setErreur(null);
          }}
          className="rounded-full border border-line px-5 py-2 text-sm font-semibold text-muted hover:border-sky"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}