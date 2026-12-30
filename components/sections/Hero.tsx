"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { ArrowRight, BadgeCheck, ClipboardList, ShieldCheck } from "lucide-react";
import HeroStatusCard from "./HeroStatusCard";
import Photo from "@/components/ui/Photo";
import { METIERS } from "@/lib/types";


const professionnels = ["plombier", "électricien", "frigoriste", "réparateur"]; // même ordre que METIERS

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const trust = [
  { icon: ShieldCheck, label: "Profils vérifiés" },
  { icon: ClipboardList, label: "Suivi en temps réel" },
  { icon: BadgeCheck, label: "Avis vérifiés" },
];

export default function Hero() {
  // Un « tic » toutes les 1,2 s : quatre étapes par métier, puis on passe au métier suivant.
  const [tic, setTic] = useState(0);
  const calme = useReducedMotion();
  useEffect(() => {
    if (calme) return;
    const id = setInterval(() => setTic((t) => t + 1), 1200);
    return () => clearInterval(id);
  }, [calme]);
  const index = Math.floor(tic / 4) % METIERS.length;

  return (
    <section className="relative isolate overflow-hidden bg-navy pb-16 pt-20 text-white sm:pt-24 lg:pt-28">
      {/* Décor : cercles concentriques, clin d'œil à la présentation */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {[480, 720, 960].map((size, i) => (
          <motion.div
            key={size}
            className="absolute -right-48 top-1/2 -translate-y-1/2 rounded-full border border-white/10"
            style={{ width: size, height: size }}
            animate={{ scale: [1, 1.04, 1] }}
            transition={{
              duration: 8,
              delay: i * 1.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
        <div className="absolute -right-24 top-10 h-105 w-105 rounded-full bg-ocean/40 blur-3xl" />
        <div className="absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-sky/10 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.span
            variants={item}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-white/80"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Services locaux · Sénégal
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-5 sm:mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.25rem]"
          >
            <span className="sr-only">Le bon professionnel, près de chez vous.</span>
            <span aria-hidden className="block">
              Le bon{" "}
              <span className="relative inline-block text-accent">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={index}
                    initial={{ y: "45%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-45%", opacity: 0 }}
                    transition={{ type: "spring", stiffness: 220, damping: 24 }}
                    className="inline-block"
                  >
                    {professionnels[index]},
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
            <span aria-hidden className="block bg-linear-to-r from-sky to-white bg-clip-text text-transparent">
            près de chez vous.
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-4 max-w-xl text-base sm:mt-6 sm:text-lg leading-relaxed text-white/70"
          >
            AllôPro facilite la mise en relation et le suivi de vos prestations :
            plomberie, électricité, climatisation et réparation d&apos;appareils.
            Une demande claire, un suivi à chaque étape, un avis vérifié à la fin.
          </motion.p>

          <motion.div variants={item} className="mt-7 sm:mt-9 flex flex-wrap gap-4">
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
              Je suis prestataire
            </Link>
          </motion.div>

          <motion.ul
            variants={item}
            className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/70"
          >
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="h-5 w-5 text-sky" />
                {label}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          className="relative mx-auto mb-10 w-full max-w-md lg:max-w-none"
        >
          <Photo
            src="/images/second-hero.jpeg"
            alt="Un technicien souriant, casque blanc et gilet jaune fluo, les bras croisés devant un bâtiment"
            priority
            className="h-100 rounded-4xl border border-white/10 shadow-2xl sm:h-115 lg:h-125"
            imgClassName="object-[center_80%]"
        />
          <div
            aria-hidden
            className="absolute inset-0 rounded-4xl bg-linear-to-t from-navy/70 via-transparent to-transparent"
          />

          <motion.div
            className="absolute right-4 top-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-navy shadow-xl sm:-right-3"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
         >
            <ShieldCheck className="h-5 w-5 text-ocean" /> Profil vérifié
         </motion.div>

         <div className="absolute -bottom-8 left-4 right-4 sm:-left-8 sm:right-auto sm:w-90">
           <HeroStatusCard metier={METIERS[index]} active={tic % 4} />
        </div>
        </motion.div>
      </div>
    </section>
  );
}