// Dates affichées à l'utilisateur. Le fuseau est fixé (Dakar) pour que le rendu soit
// identique côté serveur et dans le navigateur.
const DATE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Dakar",
});

const DATE_HEURE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Dakar",
});

export function formaterDate(iso: string): string {
  return DATE.format(new Date(iso));
}

export function formaterDateHeure(iso: string): string {
  return DATE_HEURE.format(new Date(iso));
}