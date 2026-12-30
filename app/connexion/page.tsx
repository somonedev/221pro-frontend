import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import FormulaireConnexion from "@/components/auth/FormulaireConnexion";
import { getComptesDemo } from "@/lib/api";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connectez-vous à AllôPro pour suivre vos demandes et vos missions.",
  alternates: { canonical: "/connexion" },
};

export default function PageConnexion() {
  const comptes = getComptesDemo();

  return (
    <AuthShell
      titre="Content de vous revoir"
      sousTitre="Connectez-vous pour suivre vos demandes et vos missions."
      pied={
        <>
          Pas encore de compte ?{" "}
          <Link href="/inscription" className="font-semibold text-ocean hover:underline">
            Créer un compte
          </Link>
        </>
      }
    >
      <FormulaireConnexion comptes={comptes} />
    </AuthShell>
  );
}