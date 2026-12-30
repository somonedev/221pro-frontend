// Informations du site utilisées par le référencement et les aperçus de liens.
// L'adresse publique vient, dans l'ordre : de NEXT_PUBLIC_SITE_URL (nom de domaine choisi),
// puis de Vercel (fournie automatiquement au déploiement), sinon du serveur local.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const URL_SITE =
  process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");

export const NOM_SITE = "AllôPro";

export const TITRE_ACCUEIL = "AllôPro · Plombier, électricien et frigoriste à Dakar";

export const DESCRIPTION_SITE =
  "Trouvez à Dakar un plombier, un électricien, un frigoriste ou un réparateur au profil vérifié, puis suivez votre demande en temps réel.";
