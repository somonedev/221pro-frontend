import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { DESCRIPTION_SITE, NOM_SITE, TITRE_ACCUEIL, URL_SITE } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE),
  // Chaque page donne un titre court ; « · AllôPro » est ajouté automatiquement.
  title: { default: TITRE_ACCUEIL, template: `%s · ${NOM_SITE}` },
  description: DESCRIPTION_SITE,
  applicationName: NOM_SITE,
  // Aperçu des liens partagés (WhatsApp, Facebook, LinkedIn…). L'image est app/opengraph-image.jpg.
  openGraph: { type: "website", siteName: NOM_SITE, locale: "fr_SN" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0b1630",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={jakarta.variable}>
      <body className="font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}