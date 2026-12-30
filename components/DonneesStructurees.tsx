import { LIBELLES_METIER, METIERS } from "@/lib/types";
import { DESCRIPTION_SITE, NOM_SITE, URL_SITE } from "@/lib/site";

// Description du service dans le format que lisent les moteurs de recherche (schema.org).
// On n'y met que des informations vraies : ni note ni avis inventés.
export default function DonneesStructurees() {
  const donnees = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${URL_SITE}/#organisation`,
        name: NOM_SITE,
        url: URL_SITE,
        logo: `${URL_SITE}/icons/icone-512.png`,
      },
      { "@type": "WebSite", name: NOM_SITE, url: URL_SITE, inLanguage: "fr" },
      {
        "@type": "Service",
        name: "Mise en relation avec des professionnels locaux",
        description: DESCRIPTION_SITE,
        provider: { "@id": `${URL_SITE}/#organisation` },
        areaServed: { "@type": "City", name: "Dakar" },
        serviceType: METIERS.map((m) => LIBELLES_METIER[m]),
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, "\\u003c") }}
    />
  );
}
