"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, PhoneCall, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const links = [
  { href: "#comment-ca-marche", label: "Comment ça marche" },
  { href: "#metiers", label: "Métiers" },
  { href: "#garanties", label: "Garanties" },
  { href: "#pour-qui", label: "Pour qui ?" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const { utilisateur, pret, deconnecter } = useAuth();
  const connecte = pret && utilisateur !== null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? "border-b border-white/10 bg-navy/85 backdrop-blur-lg"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-xl font-extrabold text-white"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-sky to-ocean">
            <PhoneCall className="h-5 w-5" />
          </span>
          <span>
            Allô<span className="text-sky">Pro</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="text-sm font-medium text-white/70 transition hover:text-white"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-4 md:flex">
          {connecte ? (
            <>
              <button
                onClick={deconnecter}
                className="text-sm font-semibold text-white/80 transition hover:text-white"
              >
                Déconnexion
              </button>
              <Link
                href="/espace"
                className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-navy transition hover:brightness-110"
              >
                Mon espace
              </Link>
            </>
          ) : (
            <>
             <Link
                href="/connexion"
                className="text-sm font-semibold text-white/80 transition hover:text-white"
              >
                Se connecter
              </Link>
              <Link
                href="/inscription"
                className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-navy transition hover:brightness-110"
              >
                Rejoindre
              </Link>
            </>
         )}
        </div>

        <button
          className="text-white md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden md:hidden"
          >
            <ul className="flex flex-col gap-1 px-6 pb-6">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-3 font-medium text-white/80 hover:bg-white/5"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                {connecte ? (
                  <Link
                    href="/espace"
                    onClick={() => setOpen(false)}
                    className="block rounded-full bg-accent py-3 text-center font-bold text-navy"
                  >
                    Mon espace
                  </Link>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/connexion"
                      onClick={() => setOpen(false)}
                      className="block rounded-full border border-white/25 py-3 text-center font-semibold text-white"
                    >
                      Se connecter
                    </Link>
                    <Link
                      href="/inscription"
                      onClick={() => setOpen(false)}
                      className="block rounded-full bg-accent py-3 text-center font-bold text-navy"
                    >
                      Rejoindre
                    </Link>
                  </div>
                )}
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}