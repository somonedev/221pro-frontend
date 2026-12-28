"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";
import ChampTexte, { classeChamp } from "@/components/auth/ChampTexte";
import { useMoi } from "@/components/espace/GardeSession";
import { publierDemande } from "@/lib/api";
import {
  DESCRIPTION_DEMANDE_MAX,
  ORDRE_CHAMPS_DEMANDE,
  TITRE_MAX,
  validerDemande,
  type ErreursDemande,
} from "@/lib/formulaires";
import { LIBELLES_METIER, METIERS, type Metier } from "@/lib/types";

const carteChoix = (actif: boolean) =>
  `flex cursor-pointer items-center justify-center rounded-2xl border bg-white p-4 text-center text-sm font-semibold transition focus-within:ring-2 focus-within:ring-sky/60 ${
    actif ? "border-ocean ring-2 ring-sky/40" : "border-line hover:border-sky"
  }`;

export default function FormulaireDemande() {
  const router = useRouter();
  const moi = useMoi();

  const [metier, setMetier] = useState<Metier | null>(null);
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [quartier, setQuartier] = useState(moi.quartier);
  const [urgente, setUrgente] = useState(false);
  const [erreurs, setErreurs] = useState<ErreursDemande>({});
  const [erreurGenerale, setErreurGenerale] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  // Seul un client publie des demandes.
  useEffect(() => {
    if (moi.role !== "client") router.replace("/espace");
  }, [moi.role, router]);

  function effacerErreur(champ: keyof ErreursDemande) {
    setErreurs((e) => {
      if (!(champ in e)) return e;
      const copie = { ...e };
      delete copie[champ];
      return copie;
    });
  }

  async function soumettre(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setErreurGenerale(null);

    const trouvees = validerDemande({ metier, titre, description, quartier });
    setErreurs(trouvees);
    const premiere = ORDRE_CHAMPS_DEMANDE.find((champ) => trouvees[champ]);
    if (premiere || !metier) {
      document.getElementById(premiere ?? "metier")?.focus();
      return;
    }

    setEnCours(true);
    const resultat = await publierDemande({
      clientId: moi.id,
      metier,
      titre,
      description,
      quartier,
      urgente,
    });
    setEnCours(false);

    if ("erreur" in resultat) {
      setErreurGenerale(resultat.erreur);
      return;
    }
    // Formulaire remis à zéro : Next.js garde cette page en mémoire quand on la quitte.
    setMetier(null);
    setTitre("");
    setDescription("");
    setUrgente(false);
    setQuartier(moi.quartier);
    router.push(`/espace/demandes/${resultat.demande.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-bold uppercase tracking-widest text-ocean">Nouvelle demande</p>
      <h1 className="mt-1 text-3xl font-extrabold">De quoi avez-vous besoin ?</h1>
      <p className="mt-2 text-muted">
        Plus votre description est précise, plus vite un prestataire pourra s&apos;engager.
      </p>

      <form onSubmit={soumettre} noValidate className="mt-8 space-y-6 rounded-3xl border border-line bg-white p-6 sm:p-8">
        {erreurGenerale && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {erreurGenerale}
          </p>
        )}

        <fieldset aria-describedby={erreurs.metier ? "metier-erreur" : undefined}>
          <legend className="text-sm font-semibold">Métier concerné</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {METIERS.map((m, index) => (
              <label key={m} className={carteChoix(metier === m)}>
                <input
                  id={index === 0 ? "metier" : undefined}
                  type="radio"
                  name="metier"
                  value={m}
                  checked={metier === m}
                  onChange={() => {
                    setMetier(m);
                    effacerErreur("metier");
                  }}
                  className="sr-only"
                />
                {LIBELLES_METIER[m]}
              </label>
            ))}
          </div>
          {erreurs.metier && (
            <p id="metier-erreur" className="mt-1.5 text-sm text-red-600">
              {erreurs.metier}
            </p>
          )}
        </fieldset>

        <ChampTexte
          id="titre"
          label="Résumé du besoin"
          placeholder="Ex. : Fuite sous l'évier de la cuisine"
          maxLength={TITRE_MAX + 20}
          value={titre}
          onChange={(e) => {
            setTitre(e.target.value);
            effacerErreur("titre");
          }}
          erreur={erreurs.titre}
        />

        <div>
          <label htmlFor="description" className="text-sm font-semibold">
            Description détaillée
          </label>
          <textarea
            id="description"
            rows={5}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              effacerErreur("description");
            }}
            aria-invalid={!!erreurs.description}
            aria-describedby={erreurs.description ? "description-erreur" : undefined}
            placeholder="Que se passe-t-il ? Depuis quand ? Y a-t-il un risque immédiat ?"
            className={classeChamp(erreurs.description)}
          />
          <div className="mt-1.5 flex justify-between gap-4 text-sm">
            {erreurs.description ? (
              <p id="description-erreur" className="text-red-600">
                {erreurs.description}
              </p>
            ) : (
              <span />
            )}
            <span className="text-muted">
              {description.length}/{DESCRIPTION_DEMANDE_MAX}
            </span>
          </div>
        </div>

        <ChampTexte
          id="quartier"
          label="Quartier de l'intervention"
          placeholder="Ex. : Médina"
          value={quartier}
          onChange={(e) => {
            setQuartier(e.target.value);
            effacerErreur("quartier");
          }}
          erreur={erreurs.quartier}
        />

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4">
          <input
            type="checkbox"
            checked={urgente}
            onChange={(e) => setUrgente(e.target.checked)}
            className="mt-1 h-4 w-4 accent-ocean"
          />
          <span>
            <span className="block text-sm font-bold">C&apos;est urgent</span>
            <span className="block text-sm text-muted">
              Fuite importante, panne dangereuse : la demande sera signalée comme urgente.
            </span>
          </span>
        </label>

        <button
          type="submit"
          disabled={enCours}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 font-bold text-navy shadow-lg shadow-accent/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enCours ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          Publier ma demande
        </button>
      </form>
    </div>
  );
}