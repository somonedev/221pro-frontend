import { formaterTelephone } from "./formulaires";
import {
  avis as avisDepart,
  demandes as demandesDepart,
  signalements as signalementsDepart,
  utilisateurs as utilisateursDepart,
} from "./mock-data";
import { verifierSignalement, verifierTransition } from "./regles";
import type {
  Avis,
  Contact,
  Demande,
  DonneesInscription,
  Metier,
  NoteAvis,
  Prestataire,
  PrestataireComplet,
  ProfilPublic,
  Role,
  Signalement,
  StatutDemande,
  Statistiques,
  Utilisateur,
} from "./types";
import type { Donnees } from "./validation";

// Latence simulée (en millisecondes) pour imiter un vrai appel réseau.
// Mets 0 pour la désactiver.
const LATENCE_MS = 150;

function attendre(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, LATENCE_MS));
}

// ---------- Stockage provisoire ----------
// Sans back-end, le navigateur (localStorage) fait office de base de données.
// Au départ, on lit les données du fichier mock-data.ts ; dès la première modification,
// la collection complète est enregistrée et devient la référence.
// Si tu changes mock-data.ts, augmente le numéro de version pour repartir de zéro.

const PREFIXE = "allopro.v5.";

function lireCollection<T>(nom: string, depart: T[]): T[] {
  if (typeof window === "undefined") return depart;
  try {
    const brut = window.localStorage.getItem(PREFIXE + nom);
    if (brut) return JSON.parse(brut) as T[];
  } catch {
    // Données illisibles : on repart des données de départ.
  }
  return depart;
}

function ecrireCollection<T>(nom: string, valeurs: T[]): void {
  try {
    window.localStorage.setItem(PREFIXE + nom, JSON.stringify(valeurs));
  } catch {
    // Stockage indisponible : la modification vaut pour cette session seulement.
  }
}

const lireUtilisateurs = () => lireCollection<Utilisateur>("utilisateurs", utilisateursDepart);
const lireDemandes = () => lireCollection<Demande>("demandes", demandesDepart);
const lireAvis = () => lireCollection<Avis>("avis", avisDepart);
const lireSignalements = () => lireCollection<Signalement>("signalements", signalementsDepart);

// Efface toutes les données enregistrées : on repart des données de démonstration.
export function reinitialiserDonneesDemo(): void {
  try {
    const aSupprimer: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const cle = window.localStorage.key(i);
      if (cle && cle.startsWith("allopro.")) aSupprimer.push(cle);
    }
    aSupprimer.forEach((cle) => window.localStorage.removeItem(cle));
  } catch {
    // rien à faire
  }
}

// Photographie des données courantes (utile aux tests et, plus tard, à l'administration).
export function lireDonneesCourantes(): Donnees {
  return {
    utilisateurs: lireUtilisateurs(),
    demandes: lireDemandes(),
    avis: lireAvis(),
    signalements: lireSignalements(),
  };
}

function identifiant(prefixe: string): string {
  return `${prefixe}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

// Garantit que chaque date est strictement postérieure à la précédente.
function horodatageApres(precedente?: string): string {
  const maintenant = Date.now();
  const minimum = precedente ? Date.parse(precedente) + 1 : 0;
  return new Date(Math.max(maintenant, minimum)).toISOString();
}

// Liste blanche : on recopie champ par champ ce qui peut être montré à n'importe qui.
// Si un champ sensible est ajouté un jour à Utilisateur, il ne fuitera pas par erreur.
function versProfilPublic(u: Utilisateur): ProfilPublic {
  const base = { id: u.id, nom: u.nom, quartier: u.quartier, creeLe: u.creeLe, photo: u.photo };
  switch (u.role) {
    case "client":
      return { ...base, role: "client", typeClient: u.typeClient, nomStructure: u.nomStructure };
    case "prestataire":
      return {
        ...base,
        role: "prestataire",
        metiers: u.metiers,
        description: u.description,
        profilVerifie: u.profilVerifie,
        disponible: u.disponible,
      };
    case "admin":
      return { ...base, role: "admin" };
  }
}

function plusRecentDAbord<T extends { creeLe: string }>(liste: T[]): T[] {
  return [...liste].sort((a, b) => Date.parse(b.creeLe) - Date.parse(a.creeLe));
}

// ---------- Profils ----------

export async function getProfilPublic(id: string): Promise<ProfilPublic | null> {
  await attendre();
  const utilisateur = lireUtilisateurs().find((u) => u.id === id);
  return utilisateur ? versProfilPublic(utilisateur) : null;
}

export async function getPrestataires(
  filtres: {
    metier?: Metier;
    verifiesSeulement?: boolean;
    disponiblesSeulement?: boolean;
    toujoursInclure?: string | null; // le prestataire déjà choisi pour une demande
  } = {},
): Promise<Prestataire[]> {
  await attendre();
  const resultat: Prestataire[] = [];
  for (const u of lireUtilisateurs()) {
    if (u.role !== "prestataire") continue;
    const profil = versProfilPublic(u);
    if (profil.role !== "prestataire") continue;
    if (filtres.metier && !profil.metiers.includes(filtres.metier)) continue;
    if (filtres.verifiesSeulement && !profil.profilVerifie) continue;
    if (filtres.disponiblesSeulement && profil.disponible === false && profil.id !== filtres.toujoursInclure) {
      continue;
    }
    resultat.push(profil);
  }
  return resultat;
}

// Simulation de PATCH /moi/disponibilite : le prestataire choisit s'il prend de nouvelles demandes.
export async function modifierDisponibilite(
  prestataireId: string,
  disponible: boolean,
): Promise<{ utilisateur: PrestataireComplet } | { erreur: string }> {
  await attendre();
  const comptes = lireUtilisateurs();
  const index = comptes.findIndex((u) => u.id === prestataireId);
  const compte = comptes[index];
  if (!compte || compte.role !== "prestataire") return { erreur: "Prestataire introuvable." };
  const misAJour: PrestataireComplet = { ...compte, disponible };
  ecrireCollection("utilisateurs", [...comptes.slice(0, index), misAJour, ...comptes.slice(index + 1)]);
  return { utilisateur: misAJour };
}

// ---------- Demandes ----------

export async function getDemandes(
  filtres: {
    clientId?: string;
    prestataireId?: string;
    statut?: StatutDemande;
    metier?: Metier;
  } = {},
): Promise<Demande[]> {
  await attendre();
  const resultat = lireDemandes().filter(
    (d) =>
      (!filtres.clientId || d.clientId === filtres.clientId) &&
      (!filtres.prestataireId || d.prestataireId === filtres.prestataireId) &&
      (!filtres.statut || d.statut === filtres.statut) &&
      (!filtres.metier || d.metier === filtres.metier),
  );
  return plusRecentDAbord(resultat);
}

export async function getDemande(id: string): Promise<Demande | null> {
  await attendre();
  return lireDemandes().find((d) => d.id === id) ?? null;
}

// Demandes que ce prestataire peut prendre : en attente et dans ses métiers.
export async function getDemandesDisponibles(prestataireId: string): Promise<Demande[]> {
  await attendre();
  const prestataire = lireUtilisateurs().find((u) => u.id === prestataireId);
  if (!prestataire || prestataire.role !== "prestataire") return [];
  const resultat = lireDemandes().filter(
    (d) => d.statut === "en_attente" && prestataire.metiers.includes(d.metier),
  );
  return plusRecentDAbord(resultat);
}

export interface NouvelleDemande {
  clientId: string;
  metier: Metier;
  titre: string;
  description: string;
  quartier: string;
  urgente: boolean;
}

// Simulation de POST /demandes : seul un client peut publier une demande.
export async function publierDemande(
  entree: NouvelleDemande,
): Promise<{ demande: Demande } | { erreur: string }> {
  await attendre();
  const client = lireUtilisateurs().find((u) => u.id === entree.clientId);
  if (!client || client.role !== "client") {
    return { erreur: "Seul un client peut publier une demande." };
  }
  const maintenant = horodatageApres();
  const demande: Demande = {
    id: identifiant("dem"),
    clientId: client.id,
    prestataireId: null,
    metier: entree.metier,
    titre: entree.titre.trim(),
    description: entree.description.trim(),
    quartier: entree.quartier.trim(),
    urgente: entree.urgente,
    statut: "en_attente",
    historique: [{ statut: "en_attente", date: maintenant }],
    creeLe: maintenant,
  };
  ecrireCollection("demandes", [...lireDemandes(), demande]);
  return { demande };
}

// Simulation de PATCH /demandes/:id/statut : fait passer la demande à l'étape suivante
// si la personne y est autorisée (règles dans lib/regles.ts).
export async function avancerStatut(
  demandeId: string,
  acteurId: string,
): Promise<{ demande: Demande } | { erreur: string }> {
  await attendre();
  const liste = lireDemandes();
  const index = liste.findIndex((d) => d.id === demandeId);
  if (index === -1) return { erreur: "Demande introuvable." };
  const acteur = lireUtilisateurs().find((u) => u.id === acteurId);
  if (!acteur) return { erreur: "Compte introuvable." };

  const demande = liste[index];
  const verdict = verifierTransition(demande, acteur);
  if ("erreur" in verdict) return verdict;

  const derniere = demande.historique[demande.historique.length - 1]?.date;
  const misAJour: Demande = {
    ...demande,
    statut: verdict.prochain,
    prestataireId: verdict.prochain === "acceptee" ? acteur.id : demande.prestataireId,
    historique: [
      ...demande.historique,
      { statut: verdict.prochain, date: horodatageApres(derniere) },
    ],
  };
  ecrireCollection("demandes", [...liste.slice(0, index), misAJour, ...liste.slice(index + 1)]);
  return { demande: misAJour };
}

// ---------- Avis ----------

export async function getAvisDuPrestataire(prestataireId: string): Promise<Avis[]> {
  await attendre();
  return plusRecentDAbord(lireAvis().filter((a) => a.prestataireId === prestataireId));
}

export async function getAvisDeLaDemande(demandeId: string): Promise<Avis | null> {
  await attendre();
  return lireAvis().find((a) => a.demandeId === demandeId) ?? null;
}

// La note moyenne n'est pas stockée : elle se calcule à partir des avis.
export async function getNoteMoyenne(
  prestataireId: string,
): Promise<{ moyenne: number | null; nombre: number }> {
  const liste = await getAvisDuPrestataire(prestataireId);
  if (liste.length === 0) return { moyenne: null, nombre: 0 };
  const somme = liste.reduce((total, a) => total + a.note, 0);
  return { moyenne: Math.round((somme / liste.length) * 10) / 10, nombre: liste.length };
}

// Simulation de POST /avis : seul le client d'une demande terminée peut laisser un avis,
// une seule fois. C'est ce qui rend l'avis « vérifié ».
export async function laisserAvis(entree: {
  demandeId: string;
  auteurId: string;
  note: NoteAvis;
  commentaire: string;
}): Promise<{ avis: Avis } | { erreur: string }> {
  await attendre();
  const demande = lireDemandes().find((d) => d.id === entree.demandeId);
  if (!demande) return { erreur: "Demande introuvable." };
  if (demande.statut !== "terminee" || demande.prestataireId === null) {
    return { erreur: "Un avis n'est possible qu'une fois la mission terminée." };
  }
  if (demande.clientId !== entree.auteurId) {
    return { erreur: "Seul le client de cette demande peut laisser un avis." };
  }
  const existants = lireAvis();
  if (existants.some((a) => a.demandeId === demande.id)) {
    return { erreur: "Vous avez déjà laissé un avis pour cette demande." };
  }

  const cloture = demande.historique.find((e) => e.statut === "terminee")?.date;
  const nouvelAvis: Avis = {
    id: identifiant("avis"),
    demandeId: demande.id,
    auteurId: entree.auteurId,
    prestataireId: demande.prestataireId,
    note: entree.note,
    commentaire: entree.commentaire.trim(),
    creeLe: horodatageApres(cloture),
  };
  ecrireCollection("avis", [...existants, nouvelAvis]);
  return { avis: nouvelAvis };
}

// ---------- Contact ----------

// Règle de confidentialité : le contact de l'autre partie n'est révélé qu'une fois la
// demande acceptée, et seulement au client et au prestataire de cette demande.
export async function getContactAutrePartie(
  demandeId: string,
  demandeurId: string,
): Promise<Contact | null> {
  await attendre();
  const demande = lireDemandes().find((d) => d.id === demandeId);
  if (!demande || demande.statut === "en_attente" || demande.prestataireId === null) {
    return null;
  }
  let autreId: string;
  if (demandeurId === demande.clientId) autreId = demande.prestataireId;
  else if (demandeurId === demande.prestataireId) autreId = demande.clientId;
  else return null;

  const autre = lireUtilisateurs().find((u) => u.id === autreId);
  return autre ? { email: autre.email, telephone: autre.telephone } : null;
}

// ---------- Session (simulation) ----------
// Sans back-end, il n'y a ni vrai mot de passe ni vrai jeton : ces fonctions
// imitent ce que fera l'API (POST /connexion, GET /moi) et seront remplacées plus tard.

export interface CompteDemo {
  email: string;
  nom: string;
  role: Role;
  quartier: string;
  photo?: string;
  metier?: Metier; // prestataires seulement
  verifie?: boolean;
}

// Comptes proposés sur la page de connexion pour la démonstration.
// Volontairement synchrone et sans latence : la page de connexion est pré-calculée à la
// compilation, et cette liste disparaîtra avec la simulation.
export function getComptesDemo(): CompteDemo[] {
  return utilisateursDepart.map((u) => ({
    email: u.email,
    nom: u.nom,
    role: u.role,
    quartier: u.quartier,
    photo: u.photo,
    ...(u.role === "prestataire" && { metier: u.metiers[0], verifie: u.profilVerifie }),
  }));
}

// Simulation : on retrouve le compte par son e-mail. Le mot de passe n'est PAS vérifié.
export async function seConnecter(email: string): Promise<Utilisateur | null> {
  await attendre();
  const recherche = email.trim().toLowerCase();
  return lireUtilisateurs().find((u) => u.email.toLowerCase() === recherche) ?? null;
}

// Le compte complet (avec e-mail et téléphone) : à réserver à la personne elle-même.
export async function getMonCompte(id: string): Promise<Utilisateur | null> {
  await attendre();
  return lireUtilisateurs().find((u) => u.id === id) ?? null;
}

// Simulation de POST /inscription : crée le compte et le garde dans le navigateur.
// Le mot de passe n'est volontairement ni lu ni stocké.
export async function creerCompte(
  donnees: DonneesInscription,
): Promise<{ utilisateur: Utilisateur } | { erreurs: { email?: string } }> {
  await attendre();
  const email = donnees.email.trim().toLowerCase();
  const existants = lireUtilisateurs();
  if (existants.some((u) => u.email.toLowerCase() === email)) {
    return { erreurs: { email: "Un compte existe déjà avec cette adresse e-mail." } };
  }

  const base = {
    id: identifiant(`usr-${donnees.role}`),
    nom: donnees.nom.trim(),
    email,
    telephone: formaterTelephone(donnees.telephone),
    quartier: donnees.quartier.trim(),
    creeLe: new Date().toISOString(),
  };

  const utilisateur: Utilisateur =
    donnees.role === "client"
      ? {
          ...base,
          role: "client",
          typeClient: donnees.typeClient,
          nomStructure:
            donnees.typeClient === "structure" ? donnees.nomStructure?.trim() : undefined,
        }
      : {
          ...base,
          role: "prestataire",
          metiers: donnees.metiers,
          description: donnees.description?.trim() || undefined,
          profilVerifie: false, // un administrateur doit d'abord valider le profil
        };

  ecrireCollection("utilisateurs", [...existants, utilisateur]);
  return { utilisateur };
}

// Simulation de PATCH /moi/photo. « null » retire la photo.
export async function modifierPhoto(
  utilisateurId: string,
  photo: string | null,
): Promise<{ utilisateur: Utilisateur } | { erreur: string }> {
  await attendre();
  const comptes = lireUtilisateurs();
  const index = comptes.findIndex((u) => u.id === utilisateurId);
  if (index === -1) return { erreur: "Compte introuvable." };
  const compte = comptes[index];
  if (!photo && compte.role === "prestataire" && compte.profilVerifie) {
    return { erreur: "Un profil vérifié doit garder une photo." };
  }
  const misAJour: Utilisateur = { ...compte, photo: photo ?? undefined };
  try {
    window.localStorage.setItem(
      PREFIXE + "utilisateurs",
      JSON.stringify([...comptes.slice(0, index), misAJour, ...comptes.slice(index + 1)]),
    );
  } catch {
    return { erreur: "Le navigateur n'a plus de place pour enregistrer cette photo." };
  }
  return { utilisateur: misAJour };
}

// ---------- Signalements ----------

// Simulation de POST /signalements : un client ou un prestataire signale la personne
// avec qui il a eu une mission (règles dans lib/regles.ts).
export async function signalerUtilisateur(entree: {
  auteurId: string;
  utilisateurViseId: string;
  motif: string;
}): Promise<{ signalement: Signalement } | { erreur: string }> {
  await attendre();
  const comptes = lireUtilisateurs();
  const auteur = comptes.find((u) => u.id === entree.auteurId);
  const cible = comptes.find((u) => u.id === entree.utilisateurViseId);
  if (!auteur || !cible) return { erreur: "Compte introuvable." };

  const existants = lireSignalements();
  const verdict = verifierSignalement(auteur, cible, entree.motif, lireDemandes(), existants);
  if ("erreur" in verdict) return verdict;

  const signalement: Signalement = {
    id: identifiant("sig"),
    auteurId: auteur.id,
    utilisateurViseId: cible.id,
    motif: entree.motif.trim(),
    statut: "ouvert",
    creeLe: new Date().toISOString(),
  };
  ecrireCollection("signalements", [...existants, signalement]);
  return { signalement };
}

// ---------- Administration ----------
// Chaque fonction vérifie que la personne est bien administrateur : c'est l'API (et non
// l'interface) qui doit refuser, car l'interface se contourne facilement.

function estAdmin(id: string): boolean {
  return lireUtilisateurs().some((u) => u.id === id && u.role === "admin");
}

export async function getSignalements(adminId: string): Promise<Signalement[]> {
  await attendre();
  if (!estAdmin(adminId)) return [];
  return plusRecentDAbord(lireSignalements());
}

export async function traiterSignalement(
  signalementId: string,
  adminId: string,
): Promise<{ signalement: Signalement } | { erreur: string }> {
  await attendre();
  if (!estAdmin(adminId)) return { erreur: "Action réservée aux administrateurs." };
  const liste = lireSignalements();
  const index = liste.findIndex((s) => s.id === signalementId);
  if (index === -1) return { erreur: "Signalement introuvable." };
  const traite: Signalement = { ...liste[index], statut: "traite" };
  ecrireCollection("signalements", [...liste.slice(0, index), traite, ...liste.slice(index + 1)]);
  return { signalement: traite };
}

// Profils prestataires complets (avec coordonnées), pour que l'administrateur puisse les vérifier.
export async function getPrestatairesPourAdmin(adminId: string): Promise<PrestataireComplet[]> {
  await attendre();
  if (!estAdmin(adminId)) return [];
  const resultat: PrestataireComplet[] = [];
  for (const u of lireUtilisateurs()) {
    if (u.role === "prestataire") resultat.push(u);
  }
  return plusRecentDAbord(resultat);
}

export async function changerVerificationProfil(
  prestataireId: string,
  adminId: string,
  verifie: boolean,
): Promise<{ utilisateur: PrestataireComplet } | { erreur: string }> {
  await attendre();
  if (!estAdmin(adminId)) return { erreur: "Action réservée aux administrateurs." };
  const comptes = lireUtilisateurs();
  const index = comptes.findIndex((u) => u.id === prestataireId);
  const cible = comptes[index];
  if (!cible || cible.role !== "prestataire") return { erreur: "Prestataire introuvable." };
  if (verifie && !cible.photo) {
    return { erreur: "Une photo de profil est nécessaire avant de vérifier ce prestataire." };
  }
  const misAJour: PrestataireComplet = { ...cible, profilVerifie: verifie };
  ecrireCollection("utilisateurs", [...comptes.slice(0, index), misAJour, ...comptes.slice(index + 1)]);
  return { utilisateur: misAJour };
}

export async function getStatistiques(adminId: string): Promise<Statistiques | null> {
  await attendre();
  if (!estAdmin(adminId)) return null;
  const comptes = lireUtilisateurs();
  const demandesCourantes = lireDemandes();
  const avisCourants = lireAvis();

  const demandesParStatut: Record<StatutDemande, number> = {
    en_attente: 0,
    acceptee: 0,
    en_cours: 0,
    terminee: 0,
  };
  for (const d of demandesCourantes) demandesParStatut[d.statut]++;

  const somme = avisCourants.reduce((total, a) => total + a.note, 0);
  return {
    clients: comptes.filter((u) => u.role === "client").length,
    prestataires: comptes.filter((u) => u.role === "prestataire").length,
    demandes: demandesParStatut,
    avis: {
      nombre: avisCourants.length,
      moyenne:
        avisCourants.length === 0 ? null : Math.round((somme / avisCourants.length) * 10) / 10,
    },
    signalementsOuverts: lireSignalements().filter((s) => s.statut === "ouvert").length,
    profilsAVerifier: comptes.filter((u) => u.role === "prestataire" && !u.profilVerifie).length,
  };
}