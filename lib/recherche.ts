import { cleQuartier, distanceKm, positionQuartier, type Position } from "./quartiers";
import type { Prestataire } from "./types";

export interface Resultat {
  prestataire: Prestataire;
  memeQuartier: boolean;
  position: Position | null; // null : quartier absent de la carte
  note: { moyenne: number | null; nombre: number };
}

// Ordre d'affichage : profils vérifiés d'abord ; puis, dans chaque groupe,
// le même quartier, les plus proches, et les mieux notés.
export function classerResultats(
  prestataires: { prestataire: Prestataire; note: Resultat["note"] }[],
  quartier: string,
): Resultat[] {
  const centre = positionQuartier(quartier);
  const distance = (r: Resultat) =>
    centre && r.position ? distanceKm(centre, r.position) : Number.MAX_SAFE_INTEGER;

  return prestataires
    .map(({ prestataire, note }) => ({
      prestataire,
      note,
      memeQuartier: cleQuartier(prestataire.quartier) === cleQuartier(quartier),
      position: positionQuartier(prestataire.quartier),
    }))
    .sort(
      (a, b) =>
        Number(b.prestataire.profilVerifie) - Number(a.prestataire.profilVerifie) ||
        Number(b.memeQuartier) - Number(a.memeQuartier) ||
        distance(a) - distance(b) ||
        (b.note.moyenne ?? 0) - (a.note.moyenne ?? 0),
    );
}

export function initiales(nom: string): string {
  const mots = nom.trim().split(/\s+/);
  return (mots[0]?.[0] ?? "").concat(mots.length > 1 ? mots[mots.length - 1][0] : "").toUpperCase();
}
