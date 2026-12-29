"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { ClipboardList, Flag, Hammer, Inbox, LayoutDashboard, LogOut, PhoneCall, PlusCircle, RotateCcw, UserCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { BoutonPhoto, PhotoProfilProvider } from "@/components/profil/PhotoProfil";
import { reinitialiserDonneesDemo } from "@/lib/api";
import { LIBELLES_ROLE, type Role } from "@/lib/types";

const LIENS: Record<Role, { href: string; libelle: string; icone: typeof ClipboardList }[]> = {
  client: [
    { href: "/espace", libelle: "Mes demandes", icone: ClipboardList },
    { href: "/espace/demandes/nouvelle", libelle: "Nouvelle demande", icone: PlusCircle },
  ],
  prestataire: [
    { href: "/espace", libelle: "Demandes disponibles", icone: Inbox },
    { href: "/espace/missions", libelle: "Mes missions", icone: Hammer },
  ],
  admin: [
    { href: "/espace", libelle: "Vue d'ensemble", icone: LayoutDashboard },
    { href: "/espace/profils", libelle: "Profils prestataires", icone: UserCheck },
    { href: "/espace/signalements", libelle: "Signalements", icone: Flag },
  ],
};

function LiensNav({ role, chemin }: { role: Role; chemin: string | null }) {
  return (
    <ul className="flex gap-1">
      {LIENS[role].map(({ href, libelle, icone: Icone }) => {
        const actif = chemin === href;
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={actif ? "page" : undefined}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition ${
                actif ? "border-ocean text-ocean" : "border-transparent text-muted hover:text-navy"
              }`}
            >
              <Icone className="h-4 w-4" /> {libelle}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Lire l'adresse courante (usePathname) est une donnée « de requête » : avec Cache Components,
// elle doit être isolée dans un <Suspense>. En attendant, on affiche les liens sans soulignement.
function NavActive({ role }: { role: Role }) {
  const chemin = usePathname();
  return <LiensNav role={role} chemin={chemin} />;
}

export default function EspaceShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { utilisateur, pret, deconnecter } = useAuth();

  // Protection de l'espace : sans session, retour à la connexion.
  useEffect(() => {
    if (pret && !utilisateur) router.replace("/connexion");
  }, [pret, utilisateur, router]);

  function quitter() {
    deconnecter();
    router.push("/");
  }

  function reinitialiser() {
    if (!window.confirm("Effacer toutes les données de démonstration et vous déconnecter ?")) {
      return;
    }
    reinitialiserDonneesDemo();
    quitter();
  }

  // Le cadre (logo, pied de page) s'affiche toujours ; la partie propre à la personne
  // (nom, navigation, déconnexion) apparaît dès que la session est connue.
  return (
    <PhotoProfilProvider>
    <div className="flex min-h-screen flex-col bg-mist">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-extrabold text-navy">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-sky to-ocean text-white">
              <PhoneCall className="h-5 w-5" />
            </span>
            <span>
              Allô<span className="text-ocean">Pro</span>
            </span>
          </Link>
          {utilisateur && (
            <div className="flex items-center gap-3 sm:gap-4">
              {utilisateur.role !== "admin" && <BoutonPhoto moi={utilisateur} taille="h-10 w-10 text-sm" />}
              <p className="hidden text-right text-sm leading-tight sm:block">
                <span className="block font-semibold">{utilisateur.nom}</span>
                <span className="text-muted">{LIBELLES_ROLE[utilisateur.role]}</span>
              </p>
              <button
                onClick={quitter}
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold transition hover:border-sky"
              >
                <LogOut className="h-4 w-4" /> Déconnexion
              </button>
            </div>
          )}
        </div>
        <nav aria-label="Espace personnel" className="mx-auto min-h-12.25 max-w-6xl overflow-x-auto px-6">
          {utilisateur && (
            <Suspense fallback={<LiensNav role={utilisateur.role} chemin={null} />}>
              <NavActive role={utilisateur.role} />
            </Suspense>
          )}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">{children}</main>

      <footer className="border-t border-line py-4 text-center text-xs text-muted">
        Mode démonstration ·{" "}
        <button onClick={reinitialiser} className="inline-flex items-center gap-1 underline">
          <RotateCcw className="h-3 w-3" /> Réinitialiser les données
        </button>
      </footer>
    </div>
    </PhotoProfilProvider>
  );
}