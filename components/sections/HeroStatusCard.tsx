"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MapPin, Star, Wrench } from "lucide-react";

const steps = [
  { status: "En attente", label: "Demande publiée", detail: "Fuite signalée depuis Dakar" },
  { status: "Acceptée", label: "Prise en charge", detail: "Un plombier disponible accepte" },
  { status: "En cours", label: "Intervention", detail: "Le technicien est sur place" },
  { status: "Terminée", label: "Clôture & avis", detail: "Mission validée, avis vérifié" },
];

const badgeStyles = [
  "bg-accent/15 text-accent",
  "bg-sky/20 text-sky",
  "bg-sky/20 text-sky",
  "bg-emerald-400/15 text-emerald-300",
];

export default function HeroStatusCard() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((i) => (i + 1) % steps.length);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  const step = steps[active];

  return (
    <div className="relative rounded-2xl border border-white/10 bg-navy/90 p-5 text-white shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-ocean/60">
            <Wrench className="h-5 w-5 text-sky" />
          </span>
          <div>
            <p className="text-sm font-bold">Fuite d&apos;eau urgente</p>
            <p className="flex items-center gap-1 text-xs text-white/60">
              <MapPin className="h-3 w-3" /> Plomberie · Dakar
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.span
            key={step.status}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${badgeStyles[active]}`}
          >
            {step.status}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Barre en 4 segments : un par statut */}
      <div className="mt-4 flex gap-1.5">
        {steps.map((s, i) => (
          <span
            key={s.status}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
              i < active ? "bg-sky" : i === active ? "bg-accent" : "bg-white/10"
            }`}
          />
        ))}
      </div>

      <div className="mt-4 min-h-[2.75rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <p className="text-sm font-semibold">{step.label}</p>
            <p className="text-sm text-white/60">{step.detail}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {active === steps.length - 1 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-4 right-5 flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-bold text-navy shadow-lg"
          >
            <Star className="h-3.5 w-3.5 fill-navy" /> Avis vérifié
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}