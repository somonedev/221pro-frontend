import type { Metier, TypeClient } from "./types";

export type ProfilInscription = "client" | "prestataire";

export const LONGUEUR_MAX_DESCRIPTION = 200;

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validerEmail(email: string): string | undefined {
  const valeur = email.trim();
  if (!valeur) return "Saisissez votre adresse e-mail.";
  if (!FORMAT_EMAIL.test(valeur)) return "Cette adresse e-mail n'est pas valide.";
  return undefined;
}

// Retire les espaces, points, tirets, parenthèses et l'indicatif (+221, 00221 ou 221).
export function normaliserTelephone(brut: string): string {
  let chiffres = brut.replace(/[\s.\-()]/g, "");
  if (chiffres.startsWith("+221")) chiffres = chiffres.slice(4);
  else if (chiffres.startsWith("00221")) chiffres = chiffres.slice(5);
  else if (/^221\d{9}$/.test(chiffres)) chiffres = chiffres.slice(3);
  return chiffres;
}

// Numéro sénégalais : 9 chiffres, mobile (70, 75, 76, 77, 78) ou fixe (33).
export function validerTelephone(brut: string): string | undefined {
  if (!brut.trim()) return "Saisissez votre numéro de téléphone.";
  if (!/^(7[05678]|33)\d{7}$/.test(normaliserTelephone(brut))) {
    return "Saisissez un numéro sénégalais valide (ex. 77 123 45 67).";
  }
  return undefined;
}

// 771234567 -> "+221 77 123 45 67"
export function formaterTelephone(brut: string): string {
  const n = normaliserTelephone(brut);
  return `+221 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7, 9)}`;
}

export function validerMotDePasse(motDePasse: string): string | undefined {
  if (!motDePasse) return "Choisissez un mot de passe.";
  if (motDePasse.length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
  if (!/\p{L}/u.test(motDePasse) || !/\d/.test(motDePasse)) {
    return "Utilisez au moins une lettre et un chiffre.";
  }
  return undefined;
}

export interface ValeursInscription {
  profil: ProfilInscription;
  nom: string;
  email: string;
  telephone: string;
  quartier: string;
  motDePasse: string;
  confirmation: string;
  typeClient: TypeClient;
  nomStructure: string;
  metiers: Metier[];
  description: string;
}

export type ChampInscription =
  | "nom"
  | "email"
  | "telephone"
  | "quartier"
  | "nomStructure"
  | "metiers"
  | "description"
  | "motDePasse"
  | "confirmation";

export type ErreursInscription = Partial<Record<ChampInscription, string>>;

// Ordre d'affichage des champs : sert à placer le curseur sur la première erreur.
export const ORDRE_CHAMPS: ChampInscription[] = [
  "nom",
  "email",
  "telephone",
  "quartier",
  "nomStructure",
  "metiers",
  "description",
  "motDePasse",
  "confirmation",
];

export function validerInscription(v: ValeursInscription): ErreursInscription {
  const erreurs: ErreursInscription = {};

  if (v.nom.trim().length < 2) erreurs.nom = "Saisissez votre nom complet.";
  const erreurEmail = validerEmail(v.email);
  if (erreurEmail) erreurs.email = erreurEmail;
  const erreurTelephone = validerTelephone(v.telephone);
  if (erreurTelephone) erreurs.telephone = erreurTelephone;
  if (!v.quartier.trim()) erreurs.quartier = "Indiquez votre quartier.";

  if (v.profil === "client" && v.typeClient === "structure" && !v.nomStructure.trim()) {
    erreurs.nomStructure = "Saisissez le nom de votre structure.";
  }
  if (v.profil === "prestataire") {
    if (v.metiers.length === 0) erreurs.metiers = "Choisissez au moins un métier.";
    if (v.description.length > LONGUEUR_MAX_DESCRIPTION) {
      erreurs.description = `La description ne peut pas dépasser ${LONGUEUR_MAX_DESCRIPTION} caractères.`;
    }
  }

  const erreurMotDePasse = validerMotDePasse(v.motDePasse);
  if (erreurMotDePasse) erreurs.motDePasse = erreurMotDePasse;
  if (!v.confirmation) erreurs.confirmation = "Confirmez votre mot de passe.";
  else if (v.confirmation !== v.motDePasse) {
    erreurs.confirmation = "Les deux mots de passe ne sont pas identiques.";
  }

  return erreurs;
}


// ---------- Demande de service ----------

export const TITRE_MIN = 5;
export const TITRE_MAX = 80;
export const DESCRIPTION_DEMANDE_MIN = 15;
export const DESCRIPTION_DEMANDE_MAX = 500;
export const COMMENTAIRE_AVIS_MAX = 300;

export interface ValeursDemande {
  metier: Metier | null;
  titre: string;
  description: string;
  quartier: string;
}

export type ChampDemande = "metier" | "titre" | "description" | "quartier";
export type ErreursDemande = Partial<Record<ChampDemande, string>>;

export const ORDRE_CHAMPS_DEMANDE: ChampDemande[] = ["metier", "titre", "description", "quartier"];

export function validerDemande(v: ValeursDemande): ErreursDemande {
  const erreurs: ErreursDemande = {};
  const titre = v.titre.trim();
  const description = v.description.trim();

  if (!v.metier) erreurs.metier = "Choisissez le métier concerné.";
  if (titre.length < TITRE_MIN) erreurs.titre = `Résumez votre besoin en ${TITRE_MIN} caractères minimum.`;
  else if (titre.length > TITRE_MAX) erreurs.titre = `Le titre ne peut pas dépasser ${TITRE_MAX} caractères.`;
  if (description.length < DESCRIPTION_DEMANDE_MIN) {
    erreurs.description = `Décrivez le problème en ${DESCRIPTION_DEMANDE_MIN} caractères minimum.`;
  } else if (description.length > DESCRIPTION_DEMANDE_MAX) {
    erreurs.description = `La description ne peut pas dépasser ${DESCRIPTION_DEMANDE_MAX} caractères.`;
  }
  if (!v.quartier.trim()) erreurs.quartier = "Indiquez le quartier de l'intervention.";
  return erreurs;
}

// ---------- Avis ----------

export function validerAvis(note: number, commentaire: string): { note?: string; commentaire?: string } {
  const erreurs: { note?: string; commentaire?: string } = {};
  if (![1, 2, 3, 4, 5].includes(note)) erreurs.note = "Choisissez une note de 1 à 5.";
  if (commentaire.length > COMMENTAIRE_AVIS_MAX) {
    erreurs.commentaire = `Le commentaire ne peut pas dépasser ${COMMENTAIRE_AVIS_MAX} caractères.`;
  }
  return erreurs;
}

// ---------- Signalement ----------

export const MOTIF_MIN = 10;
export const MOTIF_MAX = 500;

export function validerMotif(motif: string): string | undefined {
  const longueur = motif.trim().length;
  if (longueur < MOTIF_MIN) return `Décrivez le problème en ${MOTIF_MIN} caractères minimum.`;
  if (longueur > MOTIF_MAX) return `Le motif ne peut pas dépasser ${MOTIF_MAX} caractères.`;
  return undefined;
}