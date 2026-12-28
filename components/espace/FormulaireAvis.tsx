"use client";

import { useState } from "react";
import { Loader2, Star } from "lucide-react";
import { classeChamp } from "@/components/auth/ChampTexte";
import { laisserAvis } from "@/lib/api";
import { COMMENTAIRE_AVIS_MAX, validerAvis } from "@/lib/formulaires";
import type { Avis, NoteAvis } from "@/lib/types";

type Props = {
  demandeId: string;
  auteurId: string;
  onPublie: (avis: Avis) => void;
};

export default function FormulaireAvis({ demandeId, auteurId, onPublie }: Props) {
  const [note, setNote] = useState(0);
  const [commentaire, setCommentaire] = useState("");
  const [erreurs, setErreurs] = useState<{ note?: string; commentaire?: string; general?: string }>({});
  const [enCours, setEnCours] = useState(false);

  async function soumettre(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const trouvees = validerAvis(note, commentaire);
    setErreurs(trouvees);
    if (trouvees.note || trouvees.commentaire) return;

    setEnCours(true);
    const resultat = await laisserAvis({
      demandeId,
      auteurId,
      note: note as NoteAvis,
      commentaire,
    });
    setEnCours(false);
    if ("erreur" in resultat) {
      setErreurs({ general: resultat.erreur });
      return;
    }
    onPublie(resultat.avis);
  }

  return (
    <form onSubmit={soumettre} noValidate className="space-y-4">
      {erreurs.general && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {erreurs.general}
        </p>
      )}

      <fieldset aria-describedby={erreurs.note ? "note-erreur" : undefined}>
        <legend className="text-sm font-semibold">Votre note</legend>
        <div className="mt-2 flex gap-1">
          {([1, 2, 3, 4, 5] as const).map((n) => (
            <label
              key={n}
              className="cursor-pointer rounded-lg p-1 focus-within:ring-2 focus-within:ring-sky/60"
            >
              <input
                type="radio"
                name="note"
                value={n}
                checked={note === n}
                onChange={() => {
                  setNote(n);
                  setErreurs((e) => ({ ...e, note: undefined }));
                }}
                aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
                className="sr-only"
              />
              <Star
                aria-hidden
                className={`h-8 w-8 transition ${n <= note ? "fill-accent text-accent" : "text-line hover:text-accent"}`}
              />
            </label>
          ))}
        </div>
        {erreurs.note && (
          <p id="note-erreur" className="mt-1.5 text-sm text-red-600">
            {erreurs.note}
          </p>
        )}
      </fieldset>

      <div>
        <label htmlFor="commentaire" className="text-sm font-semibold">
          Commentaire <span className="font-normal text-muted">(facultatif)</span>
        </label>
        <textarea
          id="commentaire"
          rows={3}
          value={commentaire}
          onChange={(e) => setCommentaire(e.target.value)}
          aria-invalid={!!erreurs.commentaire}
          placeholder="Comment s'est passée l'intervention ?"
          className={classeChamp(erreurs.commentaire)}
        />
        <div className="mt-1.5 flex justify-between gap-4 text-sm">
          {erreurs.commentaire ? <p className="text-red-600">{erreurs.commentaire}</p> : <span />}
          <span className="text-muted">
            {commentaire.length}/{COMMENTAIRE_AVIS_MAX}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={enCours}
        className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-bold text-navy transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enCours && <Loader2 className="h-5 w-5 animate-spin" />}
        Publier mon avis
      </button>
    </form>
  );
}