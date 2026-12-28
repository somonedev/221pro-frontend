import { ontInteragi } from "./regles";
import { STATUT_SUIVANT } from "./types";
import type { Avis, Demande, Signalement, Utilisateur } from "./types";

export interface Donnees {
  utilisateurs: Utilisateur[];
  demandes: Demande[];
  avis: Avis[];
  signalements: Signalement[];
}

function horodatage(date: string): number {
  return Date.parse(date);
}

function trouverDoublons(ids: string[]): string[] {
  const vus = new Set<string>();
  const doublons = new Set<string>();
  for (const id of ids) {
    if (vus.has(id)) doublons.add(id);
    vus.add(id);
  }
  return [...doublons];
}

export function verifierDonnees({
  utilisateurs,
  demandes,
  avis,
  signalements,
}: Donnees): string[] {
  const erreurs: string[] = [];
  const utilisateurParId = new Map(utilisateurs.map((u) => [u.id, u]));

  // Identifiants uniques dans chaque collection
  const collections: [string, string[]][] = [
    ["utilisateurs", utilisateurs.map((u) => u.id)],
    ["demandes", demandes.map((d) => d.id)],
    ["avis", avis.map((a) => a.id)],
    ["signalements", signalements.map((s) => s.id)],
  ];
  for (const [nom, ids] of collections) {
    for (const doublon of trouverDoublons(ids)) {
      erreurs.push(`Collection ${nom} : identifiant en double (${doublon}).`);
    }
  }

  // Utilisateurs
  const emails = new Set<string>();
  for (const u of utilisateurs) {
    const prefixe = `Utilisateur ${u.id}`;
    if (emails.has(u.email)) erreurs.push(`${prefixe} : e-mail déjà utilisé (${u.email}).`);
    emails.add(u.email);

    if ("motDePasse" in u || "motDePasseHash" in u) {
      erreurs.push(`${prefixe} : un mot de passe ne doit jamais apparaître côté front-end.`);
    }
    if (u.role === "client") {
      if (u.typeClient === "structure" && !u.nomStructure) {
        erreurs.push(`${prefixe} : une structure doit avoir un nomStructure.`);
      }
      if (u.typeClient === "particulier" && u.nomStructure) {
        erreurs.push(`${prefixe} : un particulier ne doit pas avoir de nomStructure.`);
      }
    }
    if (u.role === "prestataire" && u.metiers.length === 0) {
      erreurs.push(`${prefixe} : un prestataire doit proposer au moins un métier.`);
    }
  }

  // Demandes
  for (const d of demandes) {
    const prefixe = `Demande ${d.id}`;

    const client = utilisateurParId.get(d.clientId);
    if (!client || client.role !== "client") {
      erreurs.push(`${prefixe} : clientId doit désigner un client existant.`);
    }

    if (d.statut === "en_attente") {
      if (d.prestataireId !== null) {
        erreurs.push(`${prefixe} : prestataireId doit être null tant que la demande est en attente.`);
      }
    } else {
      const prestataire = d.prestataireId ? utilisateurParId.get(d.prestataireId) : undefined;
      if (!prestataire || prestataire.role !== "prestataire") {
        erreurs.push(`${prefixe} : prestataireId doit désigner un prestataire existant.`);
      } else if (!prestataire.metiers.includes(d.metier)) {
        erreurs.push(`${prefixe} : le prestataire ne propose pas le métier "${d.metier}".`);
      }
    }

    const h = d.historique;
    if (h.length === 0) {
      erreurs.push(`${prefixe} : l'historique est vide.`);
      continue;
    }
    if (h[0].statut !== "en_attente") {
      erreurs.push(`${prefixe} : l'historique doit commencer par "en_attente".`);
    }
    for (const etape of h) {
      if (Number.isNaN(horodatage(etape.date))) {
        erreurs.push(`${prefixe} : date invalide dans l'historique (${etape.date}).`);
      }
    }
    for (let i = 1; i < h.length; i++) {
      if (STATUT_SUIVANT[h[i - 1].statut] !== h[i].statut) {
        erreurs.push(`${prefixe} : "${h[i - 1].statut}" ne peut pas être suivi de "${h[i].statut}".`);
      }
      if (horodatage(h[i].date) <= horodatage(h[i - 1].date)) {
        erreurs.push(`${prefixe} : les dates de l'historique doivent être strictement croissantes.`);
      }
    }
    if (h[h.length - 1].statut !== d.statut) {
      erreurs.push(`${prefixe} : le statut courant ("${d.statut}") doit être la dernière étape de l'historique.`);
    }
    if (h[0].date !== d.creeLe) {
      erreurs.push(`${prefixe} : creeLe doit être égal à la date de la première étape de l'historique.`);
    }
  }

  // Avis
  const demandesAvecAvis = new Set<string>();
  for (const a of avis) {
    const prefixe = `Avis ${a.id}`;
    const demande = demandes.find((d) => d.id === a.demandeId);
    if (!demande) {
      erreurs.push(`${prefixe} : demandeId inconnu (${a.demandeId}).`);
      continue;
    }
    if (demande.statut !== "terminee") {
      erreurs.push(`${prefixe} : un avis n'existe que pour une demande terminée.`);
    }
    if (a.auteurId !== demande.clientId) {
      erreurs.push(`${prefixe} : l'avis doit être rédigé par le client de la demande.`);
    }
    if (a.prestataireId !== demande.prestataireId) {
      erreurs.push(`${prefixe} : prestataireId doit être celui de la demande.`);
    }
    if (demandesAvecAvis.has(a.demandeId)) {
      erreurs.push(`${prefixe} : il existe déjà un avis pour la demande ${a.demandeId}.`);
    }
    demandesAvecAvis.add(a.demandeId);

    const cloture = demande.historique.find((e) => e.statut === "terminee");
    if (cloture && horodatage(a.creeLe) <= horodatage(cloture.date)) {
      erreurs.push(`${prefixe} : l'avis doit être postérieur à la clôture de la demande.`);
    }
  }

    // Signalements
  for (const s of signalements) {
    const prefixe = `Signalement ${s.id}`;
    if (s.auteurId === s.utilisateurViseId) {
      erreurs.push(`${prefixe} : un utilisateur ne peut pas se signaler lui-même.`);
    }
    const auteur = utilisateurParId.get(s.auteurId);
    const cible = utilisateurParId.get(s.utilisateurViseId);
    if (!auteur || !cible) {
      erreurs.push(`${prefixe} : auteur ou utilisateur visé inconnu.`);
    } else {
      if (auteur.role === "admin" || cible.role === "admin") {
        erreurs.push(`${prefixe} : un administrateur ne peut ni signaler ni être signalé.`);
      }
      if (!ontInteragi(auteur.id, cible.id, demandes)) {
        erreurs.push(`${prefixe} : l'auteur et la personne visée doivent avoir une mission en commun.`);
      }
    }
  }
  return erreurs;
}