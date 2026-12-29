import { validerMotif } from "./formulaires";
import { ACTEUR_TRANSITION, STATUT_SUIVANT } from "./types";
import type { Demande, Signalement, StatutDemande, Utilisateur } from "./types";

// Ces règles servent à la fois à l'interface (afficher ou cacher un bouton) et à
// l'API (accepter ou refuser l'action) : elles ne sont écrites qu'une seule fois.

export const LIBELLES_ACTION: Record<Exclude<StatutDemande, "en_attente">, string> = {
  acceptee: "Accepter cette demande",
  en_cours: "Démarrer l'intervention",
  terminee: "Valider la fin de l'intervention",
};

export function peutVoirDemande(demande: Demande, moi: Utilisateur): boolean {
  if (moi.role === "admin") return true;
  if (moi.role === "client") return demande.clientId === moi.id;
  return (
    demande.prestataireId === moi.id ||
    (demande.statut === "en_attente" && moi.metiers.includes(demande.metier))
  );
}

export function verifierTransition(
  demande: Demande,
  acteur: Utilisateur,
): { prochain: Exclude<StatutDemande, "en_attente"> } | { erreur: string } {
  const prochain = STATUT_SUIVANT[demande.statut];
  if (!prochain) return { erreur: "Cette demande est déjà terminée." };
  if (ACTEUR_TRANSITION[prochain] !== acteur.role) {
    return { erreur: "Cette étape ne vous revient pas." };
  }
  if (acteur.role === "client" && demande.clientId !== acteur.id) {
    return { erreur: "Cette demande ne vous appartient pas." };
  }
  if (acteur.role === "prestataire") {
    if (prochain === "acceptee") {
      if (acteur.disponible === false) {
        return { erreur: "Vous êtes indisponible : repassez disponible pour accepter une demande." };
      }
      if (!acteur.metiers.includes(demande.metier)) {
        return { erreur: "Cette demande ne correspond pas à vos métiers." };
      }
    } else if (demande.prestataireId !== acteur.id) {
      return { erreur: "Cette mission est assignée à un autre prestataire." };
    }
  }
  return { prochain };
}

// Demandes urgentes d'abord, puis les plus récentes.
export function trierParUrgence(demandes: Demande[]): Demande[] {
  return [...demandes].sort(
    (a, b) => Number(b.urgente) - Number(a.urgente) || Date.parse(b.creeLe) - Date.parse(a.creeLe),
  );
}

const PRIORITE_MISSION: Record<StatutDemande, number> = {
  en_cours: 0,
  acceptee: 1,
  terminee: 2,
  en_attente: 3,
};

// Missions à traiter d'abord (en cours, puis à démarrer), terminées ensuite ; plus récentes en tête.
export function trierMissions(demandes: Demande[]): Demande[] {
  return [...demandes].sort(
    (a, b) =>
      PRIORITE_MISSION[a.statut] - PRIORITE_MISSION[b.statut] ||
      Date.parse(b.creeLe) - Date.parse(a.creeLe),
  );
}

// Deux personnes ont « interagi » quand l'une est le client et l'autre le prestataire
// d'une même demande (déjà acceptée).
export function ontInteragi(idA: string, idB: string, demandes: Demande[]): boolean {
  return demandes.some(
    (d) =>
      d.prestataireId !== null &&
      ((d.clientId === idA && d.prestataireId === idB) ||
        (d.clientId === idB && d.prestataireId === idA)),
  );
}

// Règles d'un signalement : un client ou un prestataire peut signaler une personne avec qui
// il a eu une mission, avec un motif suffisant, et pas deux fois de suite tant que le premier
// signalement n'est pas traité.
export function verifierSignalement(
  auteur: Utilisateur,
  cible: Utilisateur,
  motif: string,
  demandes: Demande[],
  signalements: Signalement[],
): { ok: true } | { erreur: string } {
  if (auteur.role === "admin") return { erreur: "Un administrateur ne signale pas : il traite." };
  if (auteur.id === cible.id) return { erreur: "Vous ne pouvez pas vous signaler vous-même." };
  if (cible.role === "admin") return { erreur: "Cette personne ne peut pas être signalée." };
  if (!ontInteragi(auteur.id, cible.id, demandes)) {
    return { erreur: "Vous ne pouvez signaler qu'une personne avec qui vous avez une mission." };
  }
  if (
    signalements.some(
      (s) => s.auteurId === auteur.id && s.utilisateurViseId === cible.id && s.statut === "ouvert",
    )
  ) {
    return { erreur: "Vous avez déjà un signalement en cours pour cette personne." };
  }
  const erreurMotif = validerMotif(motif);
  if (erreurMotif) return { erreur: erreurMotif };
  return { ok: true };
}