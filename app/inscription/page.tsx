import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import FormulaireInscription from "@/components/auth/FormulaireInscription";

export const metadata: Metadata = {
  title: "Créer un compte",
  description:
    "Créez votre compte AllôPro : trouvez un professionnel à Dakar, ou proposez vos services en plomberie, électricité, climatisation ou réparation.",
  alternates: { canonical: "/inscription" },
};

export default function PageInscription() {
  return (
    <AuthShell
      titre="Créez votre compte"
      sousTitre="Quelques informations suffisent pour commencer."
      pied={
        <>
          Déjà inscrit ?{" "}
          <Link href="/connexion" className="font-semibold text-ocean hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="text-muted">Chargement du formulaire…</p>}>
        <FormulaireInscription />
      </Suspense>
    </AuthShell>
  );
}