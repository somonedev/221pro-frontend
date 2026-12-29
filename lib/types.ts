export type TypeClient = "particulier" | "structure";
export type Metier = "plomberie" | "electricite" | "climatisation" | "reparation";
export type StatutDemande = "en_attente" | "acceptee" | "en_cours" | "terminee";
export type StatutSignalement = "ouvert" | "traite";
export type NoteAvis = 1 | 2 | 3 | 4 | 5;

export interface ProfilBase {
  id: string;
  nom: string;
  quartier: string;
  creeLe: string;
  photo?: string; // adresse de l'image (facultative)
}

export interface Client extends ProfilBase {
  role: "client";
  typeClient: TypeClient;
  nomStructure?: string;
}

export interface Prestataire extends ProfilBase {
  role: "prestataire";
  metiers: Metier[];
  description?: string;
  profilVerifie: boolean;
  disponible?: boolean; // absent = disponible
}

export interface Admin extends ProfilBase {
  role: "admin";
}

export interface Contact {
  email: string;
  telephone: string;
}

export type ProfilPublic = Client | Prestataire | Admin;
export type Utilisateur = ProfilPublic & Contact;
export type Role = ProfilPublic["role"];

export interface ChangementStatut {
  statut: StatutDemande;
  date: string;
}

export interface Demande {
  id: string;
  clientId: string;
  prestataireId: string | null;
  metier: Metier;
  titre: string;
  description: string;
  quartier: string;
  urgente: boolean;
  statut: StatutDemande;
  historique: ChangementStatut[];
  creeLe: string;
}

export interface Avis {
  id: string;
  demandeId: string;
  auteurId: string;
  prestataireId: string;
  note: NoteAvis;
  commentaire: string;
  creeLe: string;
}

export interface Signalement {
  id: string;
  auteurId: string;
  utilisateurViseId: string;
  motif: string;
  statut: StatutSignalement;
  creeLe: string;
}

export const STATUT_SUIVANT: Record<StatutDemande, Exclude<StatutDemande, "en_attente"> | null> = {
  en_attente: "acceptee",
  acceptee: "en_cours",
  en_cours: "terminee",
  terminee: null,
};

export const ACTEUR_TRANSITION: Record<
  Exclude<StatutDemande, "en_attente">,
  "client" | "prestataire"
> = {
  acceptee: "prestataire",
  en_cours: "prestataire",
  terminee: "client",
};

export const LIBELLES_STATUT: Record<StatutDemande, string> = {
  en_attente: "En attente",
  acceptee: "Acceptée",
  en_cours: "En cours",
  terminee: "Terminée",
};

export const LIBELLES_METIER: Record<Metier, string> = {
  plomberie: "Plomberie",
  electricite: "Électricité",
  climatisation: "Climatisation",
  reparation: "Réparation d'appareils",
};

export const LIBELLES_ROLE: Record<Role, string> = {
  client: "Client",
  prestataire: "Prestataire",
  admin: "Administrateur",
};

export const METIERS = Object.keys(LIBELLES_METIER) as Metier[];

// Ce que le formulaire d'inscription envoie à l'API. Le mot de passe voyage jusqu'à
// l'API, mais il n'est jamais stocké côté front-end.
export type DonneesInscription =
  | {
      role: "client";
      nom: string;
      email: string;
      telephone: string;
      quartier: string;
      motDePasse: string;
      typeClient: TypeClient;
      nomStructure?: string;
    }
  | {
      role: "prestataire";
      nom: string;
      email: string;
      telephone: string;
      quartier: string;
      motDePasse: string;
      metiers: Metier[];
      description?: string;
    };
    

export type PrestataireComplet = Extract<Utilisateur, { role: "prestataire" }>;

export interface Statistiques {
  clients: number;
  prestataires: number;
  demandes: Record<StatutDemande, number>;
  avis: { nombre: number; moyenne: number | null };
  signalementsOuverts: number;
  profilsAVerifier: number;
}