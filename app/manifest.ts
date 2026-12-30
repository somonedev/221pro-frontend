import type { MetadataRoute } from "next";
import { DESCRIPTION_SITE, NOM_SITE } from "@/lib/site";

// Nom et icônes utilisés quand le site est ajouté à l'écran d'accueil d'un téléphone.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NOM_SITE,
    short_name: NOM_SITE,
    description: DESCRIPTION_SITE,
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1630",
    theme_color: "#0b1630",
    icons: [
      { src: "/icons/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icone-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
