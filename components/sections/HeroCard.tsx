"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, MapPin, ShieldCheck, Star, Wrench } from "lucide-react";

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

export default function HeroCard() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((i) => (i + 1) % steps.length);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        {/* En-tête de la demande */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ocean/60">
              <Wrench className="h-6 w-6 text-sky" />
            </span>
            <div>
              <p className="font-bold">Fuite d&apos;eau urgente</p>
              <p className="flex items-center gap-1 text-sm text-white/60">
                <MapPin className="h-3.5 w-3.5" /> Plomberie · Dakar
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.span
              key={steps[active].status}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${badgeStyles[active]}`}
            >
              {steps[active].status}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Barre de progression */}
        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-linear-to-r from-sky to-accent"
            animate={{ width: `${((active + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>

        {/* Étapes */}
        <ul className="mt-6 space-y-4">
          {steps.map((s, i) => (
            <motion.li
              key={s.status}
              animate={{ opacity: i <= active ? 1 : 0.35 }}
              transition={{ duration: 0.4 }}
              className="flex items-center gap-4"
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors duration-300 ${
                  i < active
                    ? "bg-sky text-navy"
                    : i === active
                      ? "bg-accent text-navy"
                      : "bg-white/10 text-white/60"
                }`}
              >
                {i < active ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <div>
                <p className="text-sm font-semibold">{s.label}</p>
                <p className="text-sm text-white/55">{s.detail}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* Pastilles flottantes */}
      <motion.div
        className="absolute -right-3 -top-5 flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-navy shadow-xl"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <ShieldCheck className="h-5 w-5 text-ocean" /> Profil vérifié
      </motion.div>

      <AnimatePresence>
        {active === steps.length - 1 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -bottom-5 -left-3 flex items-center gap-2 rounded-2xl bg-accent px-4 py-2.5 text-sm font-bold text-navy shadow-xl"
          >
            <Star className="h-4 w-4 fill-navy" /> Avis vérifié
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}