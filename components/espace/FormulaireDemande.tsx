"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Send, Siren } from "lucide-react";
import ChampTexte, { classeChamp } from "@/components/auth/ChampTexte";
import ApercuPrestataires from "@/components/espace/demande/ApercuPrestataires";
import ChoixMetier from "@/components/espace/demande/ChoixMetier";
import { THEMES } from "@/components/espace/demande/themes";
import { useMoi } from "@/components/espace/GardeSession";
import { publierDemande } from "@/lib/api";
import {
  DESCRIPTION_DEMANDE_MAX,
  ORDRE_CHAMPS_DEMANDE,
  TITRE_MAX,
  validerDemande,
  type ErreursDemande,
} from "@/lib/formulaires";
import type { Metier } from "@/lib/types";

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

  // Avancement : une étape par information attendue.
  const etapes = [metier !== null, titre.trim() !== "", description.trim() !== "", quartier.trim() !== ""];
  const part = (etapes.filter(Boolean).length / etapes.length) * 100;

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-bold uppercase tracking-widest text-ocean">Nouvelle demande</p>
      <h1 className="mt-1 text-3xl font-extrabold">De quoi avez-vous besoin ?</h1>
      <p className="mt-2 text-muted">
        Plus votre description est précise, plus vite un prestataire pourra s&apos;engager.
      </p>

      {/* La jauge reste visible sous la barre de navigation pendant qu'on remplit. */}
      <div className="sticky top-32 z-20 mt-6 rounded-full border border-line bg-white p-1.5 shadow-sm">
        <div className="h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Avancement de la demande" aria-valuenow={part} aria-valuemin={0} aria-valuemax={100}>
          <motion.div
            className="h-full rounded-full bg-linear-to-r from-sky via-accent to-emerald-500"
            animate={{ width: `${part}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
      </div>

      <form onSubmit={soumettre} noValidate className="mt-4 space-y-6 rounded-3xl border border-line bg-white p-6 sm:p-8">
        {erreurGenerale && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {erreurGenerale}
          </p>
        )}

        <fieldset aria-describedby={erreurs.metier ? "metier-erreur" : undefined}>
          <legend className="text-sm font-semibold">Métier concerné</legend>
          <ChoixMetier
            valeur={metier}
            onChoisir={(m) => {
              setMetier(m);
              effacerErreur("metier");
            }}
          />
          {erreurs.metier && (
            <p id="metier-erreur" className="mt-1.5 text-sm text-red-600">
              {erreurs.metier}
            </p>
          )}
          {metier && <ApercuPrestataires metier={metier} quartier={quartier} />}
        </fieldset>

        <ChampTexte
          id="titre"
          label="Résumé du besoin"
          placeholder={metier ? THEMES[metier].exemple : "Ex. : Fuite sous l'évier de la cuisine"}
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

        <label
          className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
            urgente ? "alerte-urgence border-red-500 bg-red-50" : "border-line"
          }`}
        >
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
          {urgente && (
            <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: [0, -12, 12, -8, 8, 0] }} className="ml-auto text-red-600">
              <Siren className="h-8 w-8" />
            </motion.span>
          )}
        </label>

        <button
          type="submit"
          disabled={enCours}
          className={`group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-accent px-6 py-4 text-lg font-extrabold text-navy shadow-lg shadow-accent/30 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 ${part === 100 ? "bouton-pret" : ""}`}
        >
          {enCours ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5 transition group-hover:-translate-y-1 group-hover:translate-x-1" />}
          Publier ma demande
        </button>
      </form>
    </div>
  );
}