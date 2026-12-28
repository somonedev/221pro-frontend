"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Hammer, Home, Info, Loader2, UserPlus } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import ChampMotDePasse from "@/components/auth/ChampMotDePasse";
import ChampTexte, { classeChamp } from "@/components/auth/ChampTexte";
import { creerCompte } from "@/lib/api";
import {
  LONGUEUR_MAX_DESCRIPTION,
  ORDRE_CHAMPS,
  validerInscription,
  type ErreursInscription,
  type ProfilInscription,
  type ValeursInscription,
} from "@/lib/formulaires";
import { LIBELLES_METIER, METIERS, type Metier, type TypeClient } from "@/lib/types";

type Champs = Omit<ValeursInscription, "profil">;

const CHAMPS_VIDES: Champs = {
  nom: "",
  email: "",
  telephone: "",
  quartier: "",
  motDePasse: "",
  confirmation: "",
  typeClient: "particulier",
  nomStructure: "",
  metiers: [],
  description: "",
};

const QUARTIERS_SUGGERES = [
  "Plateau",
  "Médina",
  "Fann",
  "Point E",
  "Mermoz",
  "Sacré-Cœur",
  "Ouakam",
  "Ngor",
  "Almadies",
  "Yoff",
  "Parcelles Assainies",
  "Grand Yoff",
  "Liberté",
  "HLM",
  "Pikine",
  "Guédiawaye",
];

const PROFILS = [
  {
    valeur: "client" as const,
    icone: Home,
    titre: "Je cherche un professionnel",
    texte: "Particulier ou petite structure",
  },
  {
    valeur: "prestataire" as const,
    icone: Hammer,
    titre: "Je suis prestataire",
    texte: "Artisan ou technicien",
  },
];

const TYPES_CLIENT: { valeur: TypeClient; libelle: string }[] = [
  { valeur: "particulier", libelle: "Particulier" },
  { valeur: "structure", libelle: "Petite structure" },
];

function lireProfil(valeur: string | null): ProfilInscription {
  return valeur === "prestataire" ? "prestataire" : "client";
}

const carteChoix = (actif: boolean) =>
  `flex cursor-pointer items-center gap-3 rounded-2xl border bg-white p-4 transition focus-within:ring-2 focus-within:ring-sky/60 ${
    actif ? "border-ocean ring-2 ring-sky/40" : "border-line hover:border-sky"
  }`;

export default function FormulaireInscription() {
  const router = useRouter();
  const parametres = useSearchParams();
  const { connecter, utilisateur, pret } = useAuth();

  // Le profil vient TOUJOURS de l'adresse (?profil=...) : une seule source de vérité.
  // Ainsi, un lien venu de l'accueil donne le bon formulaire, même si cette page a déjà
  // été ouverte plus tôt (Next.js la garde en mémoire avec son état).
  const profil = lireProfil(parametres.get("profil"));

  const [champs, setChamps] = useState<Champs>(CHAMPS_VIDES);
  const [erreurs, setErreurs] = useState<ErreursInscription>({});
  const [enCours, setEnCours] = useState(false);

  // Une fois le compte créé (ou si la personne est déjà connectée) : direction l'espace.
  useEffect(() => {
    if (pret && utilisateur) router.replace("/espace");
  }, [pret, utilisateur, router]);

  function modifier<K extends keyof Champs>(cle: K, valeur: Champs[K]) {
    setChamps((c) => ({ ...c, [cle]: valeur }));
    // Dès qu'on corrige un champ, son message d'erreur disparaît.
    setErreurs((e) => {
      if (!(cle in e)) return e;
      const copie = { ...e };
      delete copie[cle as keyof ErreursInscription];
      return copie;
    });
  }

  function basculerMetier(metier: Metier) {
    modifier(
      "metiers",
      champs.metiers.includes(metier)
        ? champs.metiers.filter((m) => m !== metier)
        : [...champs.metiers, metier],
    );
  }

    function changerProfil(nouveau: ProfilInscription) {
    setErreurs({});
    router.replace(`/inscription?profil=${nouveau}`, { scroll: false });
  }

  async function soumettre(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();

    const trouvees = validerInscription({ profil, ...champs });
    setErreurs(trouvees);
    const premiere = ORDRE_CHAMPS.find((champ) => trouvees[champ]);
    if (premiere) {
      document.getElementById(premiere)?.focus();
      return;
    }

    setEnCours(true);
    const base = {
      nom: champs.nom,
      email: champs.email,
      telephone: champs.telephone,
      quartier: champs.quartier,
      motDePasse: champs.motDePasse,
    };
    const resultat = await creerCompte(
      profil === "client"
        ? {
            ...base,
            role: "client",
            typeClient: champs.typeClient,
            nomStructure: champs.nomStructure,
          }
        : {
            ...base,
            role: "prestataire",
            metiers: champs.metiers,
            description: champs.description,
          },
    );

    if ("erreurs" in resultat) {
      setErreurs(resultat.erreurs);
      setEnCours(false);
      document.getElementById("email")?.focus();
      return;
    }

    await connecter(resultat.utilisateur.email);
    // Le formulaire est vidé et débloqué : Next.js conserve cette page en mémoire.
    setEnCours(false);
    setChamps(CHAMPS_VIDES);
  }

  return (
    <div>
      <div className="flex gap-3 rounded-xl border border-sky/40 bg-sky/10 p-4 text-sm text-ocean">
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        <p>
          <strong>Mode démonstration.</strong> Votre compte est enregistré uniquement dans ce
          navigateur, et le mot de passe n&apos;est pas conservé.
        </p>
      </div>

      <form onSubmit={soumettre} noValidate className="mt-6 space-y-5">
        <fieldset>
          <legend className="text-sm font-semibold">Vous êtes</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {PROFILS.map(({ valeur, icone: Icone, titre, texte }) => (
              <label key={valeur} className={carteChoix(profil === valeur)}>
                <input
                  type="radio"
                  name="profil"
                  value={valeur}
                  checked={profil === valeur}
                  onChange={() => changerProfil(valeur)}
                  className="sr-only"
                />
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy text-sky">
                  <Icone className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold">{titre}</span>
                  <span className="block text-xs text-muted">{texte}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <ChampTexte
          id="nom"
          label="Nom complet"
          autoComplete="name"
          placeholder="Prénom et nom"
          value={champs.nom}
          onChange={(e) => modifier("nom", e.target.value)}
          erreur={erreurs.nom}
        />

        <ChampTexte
          id="email"
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          placeholder="vous@exemple.sn"
          value={champs.email}
          onChange={(e) => modifier("email", e.target.value)}
          erreur={erreurs.email}
        />

        <ChampTexte
          id="telephone"
          label="Téléphone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="77 123 45 67"
          value={champs.telephone}
          onChange={(e) => modifier("telephone", e.target.value)}
          erreur={erreurs.telephone}
          aide="Il ne sera communiqué qu'une fois une demande acceptée."
        />

        <ChampTexte
          id="quartier"
          label="Quartier"
          list="quartiers-suggeres"
          placeholder="Ex. : Médina"
          value={champs.quartier}
          onChange={(e) => modifier("quartier", e.target.value)}
          erreur={erreurs.quartier}
        />
        <datalist id="quartiers-suggeres">
          {QUARTIERS_SUGGERES.map((quartier) => (
            <option key={quartier} value={quartier} />
          ))}
        </datalist>

        {profil === "client" && (
          <>
            <fieldset>
              <legend className="text-sm font-semibold">Type de compte</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {TYPES_CLIENT.map(({ valeur, libelle }) => (
                  <label
                    key={valeur}
                    className={`${carteChoix(champs.typeClient === valeur)} text-sm font-semibold`}
                  >
                    <input
                      type="radio"
                      name="typeClient"
                      value={valeur}
                      checked={champs.typeClient === valeur}
                      onChange={() => modifier("typeClient", valeur)}
                      className="sr-only"
                    />
                    {libelle}
                  </label>
                ))}
              </div>
            </fieldset>

            {champs.typeClient === "structure" && (
              <ChampTexte
                id="nomStructure"
                label="Nom de la structure"
                autoComplete="organization"
                value={champs.nomStructure}
                onChange={(e) => modifier("nomStructure", e.target.value)}
                erreur={erreurs.nomStructure}
              />
            )}
          </>
        )}

        {profil === "prestataire" && (
          <>
            <fieldset aria-describedby={erreurs.metiers ? "metiers-erreur" : undefined}>
              <legend className="text-sm font-semibold">Vos métiers</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {METIERS.map((metier, index) => (
                  <label
                    key={metier}
                    className={`${carteChoix(champs.metiers.includes(metier))} text-sm font-semibold`}
                  >
                    <input
                      id={index === 0 ? "metiers" : undefined}
                      type="checkbox"
                      checked={champs.metiers.includes(metier)}
                      onChange={() => basculerMetier(metier)}
                      className="sr-only"
                    />
                    {LIBELLES_METIER[metier]}
                  </label>
                ))}
              </div>
              {erreurs.metiers && (
                <p id="metiers-erreur" className="mt-1.5 text-sm text-red-600">
                  {erreurs.metiers}
                </p>
              )}
            </fieldset>

            <div>
              <label htmlFor="description" className="text-sm font-semibold">
                Présentation <span className="font-normal text-muted">(facultatif)</span>
              </label>
              <textarea
                id="description"
                rows={3}
                value={champs.description}
                onChange={(e) => modifier("description", e.target.value)}
                aria-invalid={!!erreurs.description}
                aria-describedby={erreurs.description ? "description-erreur" : undefined}
                placeholder="Votre expérience, vos spécialités…"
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
                  {champs.description.length}/{LONGUEUR_MAX_DESCRIPTION}
                </span>
              </div>
            </div>

            <p className="rounded-xl bg-mist px-4 py-3 text-sm text-muted ring-1 ring-line">
              Notre équipe examine chaque profil prestataire avant d&apos;afficher le badge
              « Profil vérifié ».
            </p>
          </>
        )}

        <ChampMotDePasse
          id="motDePasse"
          label="Mot de passe"
          autoComplete="new-password"
          value={champs.motDePasse}
          onChange={(e) => modifier("motDePasse", e.target.value)}
          erreur={erreurs.motDePasse}
          aide="8 caractères minimum, avec au moins une lettre et un chiffre."
        />

        <ChampMotDePasse
          id="confirmation"
          label="Confirmez le mot de passe"
          autoComplete="new-password"
          value={champs.confirmation}
          onChange={(e) => modifier("confirmation", e.target.value)}
          erreur={erreurs.confirmation}
        />

        <button
          type="submit"
          disabled={enCours}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 font-bold text-navy shadow-lg shadow-accent/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enCours ? <Loader2 className="h-5 w-5 animate-spin" /> : <UserPlus className="h-5 w-5" />}
          Créer mon compte
        </button>
      </form>
    </div>
  );
}