"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { THEMES } from "@/components/espace/demande/themes";
import Photo from "@/components/ui/Photo";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const trades = [
  {
    cle: "plomberie" as const,
    title: "Plomberie",
    text: "Fuites, canalisations, installations sanitaires.",
    image: "/images/metiers/plomberie.jpg",
    alt: "Un technicien en combinaison bleue et casquette, bras croisés",
  },
  {
    cle: "electricite" as const,
    title: "Électricité",
    text: "Pannes, installations, mises en sécurité.",
    image: "/images/metiers/electricite.jpg",
    alt: "Un électricien casqué intervient sur un tableau électrique",
  },
  {
    cle: "climatisation" as const,
    title: "Climatisation",
    text: "Installation, entretien, dépannage.",
    image: "/images/metiers/climatisation.jpg",
    alt: "Un technicien installe un climatiseur mural en souriant",
  },
  {
    cle: "reparation" as const,
    title: "Réparation d'appareils",
    text: "Électroménager et équipements du quotidien.",
    image: "/images/metiers/reparation.jpg",
    alt: "Un technicien répare un appareil électroménager",
  },
];

export default function Trades() {
  // Les métiers s'animent à tour de rôle (utile sur téléphone) ; la souris prend la main.
  const zone = useRef<HTMLDivElement>(null);
  const visible = useInView(zone, { amount: 0.25 });
  const calme = useReducedMotion();
  const [actif, setActif] = useState(0);
  const [survol, setSurvol] = useState(false);

  useEffect(() => {
    if (!visible || survol || calme) return;
    const id = setInterval(() => setActif((a) => (a + 1) % trades.length), 2600);
    return () => clearInterval(id);
  }, [visible, survol, calme]);

  return (
    <section id="metiers" className="scroll-mt-20 bg-navy py-24 text-white">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          dark
          eyebrow="Périmètre pilote"
          title="4 métiers essentiels pour démarrer"
          subtitle="Un cadrage maîtrisé : on valide d'abord la réactivité locale avant d'élargir."
        />

        <div ref={zone} className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trades.map(({ cle, title, text, image, alt }, i) => {
            const { icone: Icon, degrade, particule, mouvement } = THEMES[cle];
            const allume = actif === i && !calme;
            return (
            <Reveal key={title} delay={i * 0.1} className="h-full">
              <article
                onPointerEnter={() => {
                  setActif(i);
                  setSurvol(true);
                }}
                onPointerLeave={() => setSurvol(false)}
                className={`carte-metier group relative h-full overflow-hidden rounded-2xl border bg-white/5 transition duration-500 ${
                  allume ? "carte-active -translate-y-2 border-sky/70 shadow-2xl shadow-sky/20" : "border-white/10"
                }`}
              >
                <span aria-hidden className={`particules particules-${mouvement} z-10`}>
                  {Array.from({ length: 8 }, (_, n) => (
                    <span key={n} style={{ left: `${6 + n * 12}%`, animationDelay: `${(n % 4) * 0.35 + n * 0.07}s` }}>
                      {particule}
                    </span>
                  ))}
                </span>
                <div className="relative">
                  <Photo
                    src={image}
                    alt={alt}
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3]"
                    imgClassName={`transition duration-700 ${allume ? "scale-110" : ""}`}
                  />
                  <span
                    aria-hidden
                    className={`absolute inset-0 bg-linear-to-t transition-opacity duration-500 ${degrade} ${allume ? "opacity-35" : "opacity-0"}`}
                  />
                  <span
                    className={`absolute -bottom-6 left-6 grid h-12 w-12 place-items-center rounded-xl shadow-lg transition duration-500 ${
                      allume ? `rotate-6 scale-125 bg-linear-to-br text-white ${degrade}` : "bg-accent text-navy"
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                </div>
                <div className="p-6 pt-10">
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-white/60">{text}</p>
                </div>
              </article>
            </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.2}>
          <p className="mt-10 text-center text-white/55">
            Zone pilote définie, avec d&apos;autres métiers prévus ensuite :
            menuiserie, peinture, IT, entretien.
          </p>
        </Reveal>
      </div>
    </section>
  );
}