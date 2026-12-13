import Link from "next/link";
import { PhoneCall } from "lucide-react";

const links = [
  { href: "/#comment-ca-marche", label: "Comment ça marche" },
  { href: "/#metiers", label: "Métiers" },
  { href: "/#garanties", label: "Garanties" },
  { href: "/#pour-qui", label: "Pour qui ?" },
];

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-xl font-extrabold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-sky to-ocean">
              <PhoneCall className="h-5 w-5" />
            </span>
            <span>
              Allô<span className="text-sky">Pro</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-white/60">
            La plateforme qui facilite la mise en relation et le suivi des
            prestations de services locaux au Sénégal.
          </p>
        </div>

        <nav aria-label="Pied de page">
          <p className="text-sm font-bold uppercase tracking-widest text-sky">
            Navigation
          </p>
          <ul className="mt-4 space-y-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/65 transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-sky">
            Le projet
          </p>
          <p className="mt-4 text-white/65">
            Projet de fin de formation · Xarala Full Stack
            <br />
            Phase de validation de l&apos;idée · Dakar, Sénégal
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-sm text-white/45">
        © 2026 AllôPro · Tous droits réservés
      </div>
    </footer>
  );
}