// Coordonnées APPROXIMATIVES du centre de quelques quartiers de Dakar et de sa banlieue.
// Elles servent uniquement à illustrer la recherche : ce ne sont pas des positions réelles.

export type Position = [latitude: number, longitude: number];

export const CENTRE_DAKAR: Position = [14.7167, -17.4574];

const QUARTIERS: Record<string, Position> = {
  "plateau": [14.669, -17.437],
  "medina": [14.683, -17.45],
  "fann": [14.693, -17.466],
  "point e": [14.696, -17.459],
  "mermoz": [14.708, -17.475],
  "sacre coeur": [14.715, -17.464],
  "ouakam": [14.724, -17.49],
  "ngor": [14.75, -17.512],
  "almadies": [14.743, -17.517],
  "yoff": [14.756, -17.473],
  "grand yoff": [14.737, -17.448],
  "parcelles assainies": [14.761, -17.44],
  "hlm": [14.708, -17.444],
  "grand dakar": [14.702, -17.452],
  "liberte": [14.718, -17.458],
  "liberte 6": [14.726, -17.459],
  "dieuppeul": [14.715, -17.453],
  "pikine": [14.755, -17.395],
  "guediawaye": [14.775, -17.397],
};

// « Médina », « medina » et « MÉDINA » désignent le même quartier.
export function cleQuartier(nom: string): string {
  return nom
    .replace(/œ/gi, "oe")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function positionQuartier(nom: string): Position | null {
  return QUARTIERS[cleQuartier(nom)] ?? null;
}

// Distance à vol d'oiseau en kilomètres (formule de haversine).
export function distanceKm([lat1, lon1]: Position, [lat2, lon2]: Position): number {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}
