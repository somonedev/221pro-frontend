"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Info, Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import ChampMotDePasse from "@/components/auth/ChampMotDePasse";
import ChampTexte from "@/components/auth/ChampTexte";
import type { CompteDemo } from "@/lib/api";
import { validerEmail } from "@/lib/formulaires";
import { LIBELLES_ROLE } from "@/lib/types";

interface Erreurs {
  email?: string;
  motDePasse?: string;
  general?: string;
}

function valider(email: string, motDePasse: string): Erreurs {
  const erreurs: Erreurs = {};
  const erreurEmail = validerEmail(email);
  if (erreurEmail) erreurs.email = erreurEmail;
  if (!motDePasse) erreurs.motDePasse = "Saisissez votre mot de passe.";
  return erreurs;
}

export default function FormulaireConnexion({ comptes }: { comptes: CompteDemo[] }) {
  const router = useRouter();
  const { connecter, utilisateur, pret } = useAuth();

  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [enCours, setEnCours] = useState(false);

  // Dès qu'une session existe (connexion réussie, ou personne déjà connectée),
  // on passe à l'espace personnel.
  useEffect(() => {
    if (pret && utilisateur) router.replace("/espace");
  }, [pret, utilisateur, router]);

  async function ouvrirSession(adresse: string) {
    setEnCours(true);
    setErreurs({});
    const compte = await connecter(adresse);
    // On remet TOUJOURS le formulaire à l'état « utilisable » : Next.js garde cette page en
    // mémoire quand on la quitte, et on la retrouverait bloquée sinon.
    setEnCours(false);
    if (compte) {
      setEmail("");
      setMotDePasse("");
    } else {
      setErreurs({ general: "Aucun compte de démonstration ne correspond à cette adresse." });
    }
  }

  async function soumettre(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const trouvees = valider(email, motDePasse);
    setErreurs(trouvees);
    if (Object.keys(trouvees).length > 0) return;
    await ouvrirSession(email);
  }

  return (
    <div>
      <div className="flex gap-3 rounded-xl border border-sky/40 bg-sky/10 p-4 text-sm text-ocean">
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        <p>
          <strong>Mode démonstration.</strong> Le mot de passe n&apos;est pas vérifié :
          choisissez un compte ci-dessous ou saisissez l&apos;e-mail d&apos;un de ces comptes.
        </p>
      </div>

      <form onSubmit={soumettre} noValidate className="mt-6 space-y-5">
        {erreurs.general && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {erreurs.general}
          </p>
        )}

        <ChampTexte
          id="email"
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          placeholder="vous@exemple.sn"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          erreur={erreurs.email}
        />

        <ChampMotDePasse
          id="motDePasse"
          label="Mot de passe"
          autoComplete="current-password"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          erreur={erreurs.motDePasse}
        />

        <button
          type="submit"
          disabled={enCours}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 font-bold text-navy shadow-lg shadow-accent/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enCours ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5" />}
          Se connecter
        </button>
      </form>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-widest text-ocean">
          Comptes de démonstration
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {comptes.map((compte) => (
            <li key={compte.email}>
              <button
                type="button"
                disabled={enCours}
                onClick={() => ouvrirSession(compte.email)}
                className="w-full rounded-xl border border-line bg-white px-4 py-3 text-left transition hover:border-sky hover:shadow-md disabled:opacity-60"
              >
                <span className="block text-sm font-semibold">{compte.nom}</span>
                <span className="block text-xs text-muted">{LIBELLES_ROLE[compte.role]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}