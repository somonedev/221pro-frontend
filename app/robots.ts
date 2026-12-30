import type { MetadataRoute } from "next";
import { URL_SITE } from "@/lib/site";

// Les espaces connectés ne sont pas bloqués ici : ils portent une balise « noindex »,
// que les moteurs ne peuvent lire que s'ils ont le droit de visiter la page.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${URL_SITE}/sitemap.xml`,
  };
}
