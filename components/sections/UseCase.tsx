"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Hourglass, ThumbsUp, UserCheck, Wrench } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const steps = [
  {
    status: "En attente",
    title: "Demande publiée",
    text: "Un particulier signale une fuite en catégorie Plomberie avec son quartier.",
    icon: Hourglass,
  },
  {
    status: "Acceptée",
    title: "Prise en charge",
    text: "Un plombier disponible accepte ; la demande passe à Acceptée.",
    icon: UserCheck,
  },
  {
    status: "En cours",
    title: "Intervention",
    text: "Sur place, le technicien démarre et passe le statut à En cours.",
    icon: Wrench,
  },
  {
    status: "Terminée",
    title: "Clôture & avis",
    text: "Réparation achevée, la mission passe à Terminée avec avis vérifié.",
    icon: ThumbsUp,
  },
];

export default function UseCase() {
  const [active, setActive] = useState(0);
  const step = steps[active];
  const isLast = active === steps.length - 1;

  return (
    <section id="cas-d-usage" className="scroll-mt-20 bg-white py-24">
      <div className="mx-auto max-w-5xl px-6">
        <SectionHeading
          eyebrow="Cas d'usage concret"
          title="Une fuite d'eau urgente à Dakar"
          subtitle="De la publication de la demande à la clôture avec un avis vérifié."
        />

        <Reveal className="mt-14">
          {/* Stepper */}
          <div className="relative">
            <div className="absolute left-[12.5%] right-[12.5%] top-6 h-0.5 bg-line">
              <motion.div
                className="h-full bg-ocean"
                animate={{ width: `${(active / (steps.length - 1)) * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>

            <div className="relative grid grid-cols-4">
              {steps.map((s, i) => (
                <button
                  key={s.status}
                  onClick={() => setActive(i)}
                  aria-current={i === active ? "step" : undefined}
                  className="group flex flex-col items-center gap-3 text-center"
                >
                  <motion.span
                    animate={{ scale: i === active ? 1.12 : 1 }}
                    className={`grid h-12 w-12 place-items-center rounded-full border-2 text-sm font-bold transition-colors duration-300 ${
                      i < active
                        ? "border-ocean bg-ocean text-white"
                        : i === active
                          ? "border-accent bg-accent text-navy shadow-lg shadow-accent/30"
                          : "border-line bg-white text-muted group-hover:border-sky"
                    }`}
                  >
                    {i < active ? <Check className="h-5 w-5" /> : i + 1}
                  </motion.span>
                  <span
                    className={`text-xs font-semibold sm:text-sm ${
                      i === active ? "text-navy" : "text-muted"
                    }`}
                  >
                    {s.status}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Panneau de détail */}
          <div className="mt-10 overflow-hidden rounded-3xl bg-navy p-8 text-white sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-6 sm:flex-row sm:items-center"
              >
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-ocean/60 text-sky">
                  <step.icon className="h-8 w-8" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-accent">
                    Étape {active + 1} · {step.status}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold">{step.title}</h3>
                  <p className="mt-2 max-w-xl text-white/70">{step.text}</p>
                </div>
              </motion.div>
            </AnimatePresence>

            <button
              onClick={() => setActive(isLast ? 0 : active + 1)}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/20 w-full justify-center sm:w-auto"
            >
              {isLast ? "Rejouer le scénario" : "Étape suivante"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}