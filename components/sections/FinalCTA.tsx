import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

export default function FinalCTA() {
  return (
    <section className="bg-mist py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-4xl bg-navy px-8 py-16 text-center text-white sm:px-16 sm:py-20">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
              <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
              <div className="absolute -right-40 -top-40 h-112 w-md rounded-full border border-white/10" />
              <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-ocean/40 blur-3xl" />
            </div>

            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
              Remplaçons l&apos;informel par un suivi clair et des avis vérifiés.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">
              Que vous cherchiez un professionnel ou que vous souhaitiez
              développer votre activité, AllôPro est fait pour vous.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                href="/inscription?profil=client"
                className="bouton-pret group relative inline-flex w-full overflow-hidden items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-3.5 text-[15px] font-bold text-navy shadow-lg shadow-accent/20 transition hover:brightness-110 max-[360px]:text-sm sm:w-auto sm:px-7 sm:text-base"
              >
                Trouver un professionnel
                <ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-1" />
              </Link>
              <Link
                href="/inscription?profil=prestataire"
                className="inline-flex w-full items-center justify-center whitespace-nowrap rounded-full border border-white/25 px-5 py-3.5 text-[15px] font-semibold text-white transition hover:bg-white/10 max-[360px]:text-sm sm:w-auto sm:px-7 sm:text-base"
              >
                Devenir prestataire
              </Link>
            </div>

            <p className="mt-8 text-sm text-white/50">
              Accès gratuit pour les particuliers · Inscription de base libre
              pour les prestataires
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}