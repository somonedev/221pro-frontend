import type { MetadataRoute } from "next";
import { URL_SITE } from "@/lib/site";

// Seules les pages publiques figurent dans le plan du site.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${URL_SITE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${URL_SITE}/inscription`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${URL_SITE}/connexion`, changeFrequency: "monthly", priority: 0.3 },
  ];
}
