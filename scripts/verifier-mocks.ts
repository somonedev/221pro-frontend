import { avis, demandes, signalements, utilisateurs } from "../lib/mock-data";
import { verifierDonnees } from "../lib/validation";

const erreurs = verifierDonnees({ utilisateurs, demandes, avis, signalements });

if (erreurs.length === 0) {
  console.log(
    `✓ Données cohérentes : ${utilisateurs.length} utilisateurs, ${demandes.length} demandes, ${avis.length} avis, ${signalements.length} signalements.`,
  );
} else {
  console.error(`✗ ${erreurs.length} problème(s) détecté(s) :`);
  for (const erreur of erreurs) console.error(`  - ${erreur}`);
  process.exit(1);
}