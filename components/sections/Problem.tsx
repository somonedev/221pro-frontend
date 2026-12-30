"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Check, Hammer, Users, X } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const columns = [
  {
    icon: Users,
    tag: "Côté demande",
    title: "Particuliers & structures",
    points: [
      ["Recherche basée sur le bouche-à-oreille en cas d'urgence", "Recherche par métier, votre quartier en premier"],
      ["Échanges informels sans engagement ni traçabilité", "Une demande écrite, avec un statut et un historique"],
      ["Aucune visibilité sur l'avancement de l'intervention", "L'avancement suivi à chaque étape"],
      ["Difficulté à identifier un professionnel sérieux dans son quartier", "Profils vérifiés et avis de vrais clients"],
    ],
  },
  {
    icon: Hammer,
    tag: "Côté offre",
    title: "Artisans & techniciens",
    points: [
      ["Demandes reçues de façon dispersée : appels et messages", "Toutes les demandes réunies au même endroit"],
      ["Risque d'oublis, de retards et de désorganisation", "Chaque mission a son statut : rien ne s'oublie"],
      ["Visibilité limitée au réseau proche malgré le savoir-faire", "Visible par les clients qui cherchent votre métier"],
      ["Aucun historique pour bâtir une réputation durable", "Des avis qui construisent votre réputation"],
    ],
  },
];

export default function Problem() {
  const [avec, setAvec] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const visible = useInView(zone, { amount: 0.6 });
  const calme = useReducedMotion();
  const dejaBascule = useRef(false); // une seule bascule automatique, jamais après un clic

  useEffect(() => {
    if (!visible || calme || dejaBascule.current) return;
    const id = setTimeout(() => {
      dejaBascule.current = true;
      setAvec(true);
    }, 3500);
    return () => clearTimeout(id);
  }, [visible, calme]);

  function choisir(valeur: boolean) {
    dejaBascule.current = true;
    setAvec(valeur);
  }

  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Le constat terrain"
          title="Un besoin réel freiné par l'informel"
          subtitle="Trouver un prestataire fiable près de chez soi et suivre son intervention reste difficile."
        />

        <div className="mt-10 flex justify-center">
          <div role="group" aria-label="Comparer" className="inline-flex rounded-full border border-line bg-mist p-1.5">
            {[false, true].map((valeur) => (
              <button
                key={String(valeur)}
                type="button"
                aria-pressed={avec === valeur}
                onClick={() => choisir(valeur)}
                className={`relative rounded-full px-5 py-2.5 text-sm font-bold transition-colors sm:px-7 ${
                  avec === valeur ? "text-white" : "text-muted hover:text-navy"
                }`}
              >
                {avec === valeur && (
                  <motion.span
                    layoutId="bascule-constat"
                    className={`absolute inset-0 rounded-full ${valeur ? "bg-emerald-700" : "bg-navy"}`}
                  />
                )}
                <span className="relative">{valeur ? "Avec AllôPro" : "Aujourd'hui"}</span>
              </button>
            ))}
          </div>
        </div>

        <div ref={zone} className="mt-10 grid gap-6 lg:grid-cols-2">
          {columns.map(({ icon: Icon, tag, title, points }, i) => (
            <Reveal key={tag} delay={i * 0.15} className="h-full">
              <div
                className={`h-full rounded-3xl border p-8 transition-colors duration-700 ${
                  avec ? "border-emerald-200 bg-emerald-50 shadow-xl shadow-emerald-900/5" : "border-line bg-mist"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`grid h-12 w-12 place-items-center rounded-2xl transition-colors duration-700 ${
                      avec ? "bg-emerald-700 text-white" : "bg-navy text-sky"
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-ocean">{tag}</p>
                    <h3 className="text-xl font-bold">{title}</h3>
                  </div>
                </div>
                <ul className="mt-6 space-y-4">
                  {points.map(([probleme, solution], rang) => {
                    const delai = calme ? 0 : (rang * 2 + i) * 0.12;
                    return (
                      <li key={probleme} className="flex gap-3">
                        <motion.span
                          key={String(avec)}
                          initial={calme ? false : { scale: 0, rotate: -120 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 16, delay: delai }}
                          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                            avec ? "bg-emerald-600 text-white" : "bg-red-100 text-red-500"
                          }`}
                        >
                          {avec ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" />}
                        </motion.span>
                        {/* Les deux textes occupent la même case : la carte ne change pas de taille. */}
                        <span className="grid min-w-0">
                          {[probleme, solution].map((texte, n) => {
                            const montre = avec === (n === 1);
                            return (
                              <motion.span
                                key={n}
                                aria-hidden={!montre}
                                initial={false}
                                animate={{ opacity: montre ? 1 : 0, x: montre ? 0 : 24 }}
                                transition={{ delay: montre ? delai : 0, duration: 0.3 }}
                                className={`col-start-1 row-start-1 ${n === 1 ? "font-semibold text-navy" : "text-muted"}`}
                              >
                                {texte}
                              </motion.span>
                            );
                          })}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-8 rounded-2xl bg-navy px-8 py-6 text-center text-white sm:text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">Enjeu central</span>
            <p className="mt-1 text-lg font-semibold">
              Créer un cadre simple, traçable et rassurant pour les deux côtés du service.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
