"use client";

import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Check, Copy, MapPin, Phone, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { getContactAutrePartie } from "@/lib/api";
import { initiales, type Resultat } from "@/lib/recherche";
import type { Contact, Demande } from "@/lib/types";

const CONFETTIS = Array.from({ length: 18 }, (_, i) => ({
  x: Math.cos((i / 18) * Math.PI * 2) * (90 + (i % 3) * 30),
  y: Math.sin((i / 18) * Math.PI * 2) * (70 + (i % 3) * 25),
  couleur: ["bg-accent", "bg-sky", "bg-emerald-500", "bg-ocean"][i % 4],
}));

export default function CarteAcceptation({ demande, resultat }: { demande: Demande; resultat: Resultat }) {
  const reduit = useReducedMotion();
  const [contact, setContact] = useState<Contact | null>(null);
  const [copie, setCopie] = useState<"non" | "oui" | "echec">("non");
  const { prestataire, note, memeQuartier } = resultat;
  // « El Hadji Lô » → « El Hadji » ; « Ibrahima Sarr » → « Ibrahima »
  const prenom = prestataire.nom.split(" ").slice(0, -1).join(" ") || prestataire.nom;

  // Les coordonnées passent par l'API, qui vérifie que le client a le droit de les voir.
  useEffect(() => {
    let annule = false;
    void getContactAutrePartie(demande.id, demande.clientId).then((c) => {
      if (!annule) setContact(c);
    });
    return () => {
      annule = true;
    };
  }, [demande.id, demande.clientId]);

  async function copier(numero: string) {
    try {
      await navigator.clipboard.writeText(numero);
      setCopie("oui");
    } catch {
      setCopie("echec");
    }
    setTimeout(() => setCopie("non"), 2500);
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 180, damping: 18 }}
      className="flex flex-col items-center justify-center border-t border-line p-6 text-center lg:border-l lg:border-t-0"
    >
      <div className="relative">
        {!reduit &&
          CONFETTIS.map((c, i) => (
            <motion.span
              key={i}
              aria-hidden
              className={`absolute left-1/2 top-1/2 h-2 w-2 rounded-full ${c.couleur}`}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x: c.x, y: c.y, opacity: 0, scale: 0.4 }}
              transition={{ duration: 1.3, ease: "easeOut", delay: 0.15 }}
            />
          ))}
        <span className="grid h-24 w-24 place-items-center rounded-full bg-linear-to-br from-sky to-ocean text-3xl font-extrabold text-white ring-4 ring-emerald-500 ring-offset-4">
          {initiales(prestataire.nom)}
        </span>
      </div>

      <p className="mt-5 flex items-center gap-1.5 text-xl font-extrabold">
        {prestataire.nom}
        {prestataire.profilVerifie && <BadgeCheck className="h-5 w-5 text-ocean" aria-label="Profil vérifié" />}
      </p>
      <p className="mt-1 flex flex-wrap items-center justify-center gap-x-4 text-sm text-muted">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-4 w-4" /> {memeQuartier ? `${prestataire.quartier}, comme vous` : prestataire.quartier}
        </span>
        {note.moyenne !== null && (
          <span className="inline-flex items-center gap-1">
            <Star className="h-4 w-4 fill-accent text-accent" />
            {note.moyenne.toLocaleString("fr-FR")} ({note.nombre} avis)
          </span>
        )}
      </p>

      {contact && (
        <div className="mt-6 w-full max-w-xs space-y-3">
          <a
            href={`tel:${contact.telephone.replace(/\s/g, "")}`}
            className="flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 font-bold text-navy shadow-lg shadow-accent/30 transition hover:scale-105 hover:brightness-110"
          >
            <Phone className="h-5 w-5" /> Appeler {prenom}
          </a>
          <button
            onClick={() => copier(contact.telephone)}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold transition hover:border-sky"
          >
            {copie === "oui" ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            <span aria-live="polite">
              {copie === "oui" ? "Numéro copié !" : copie === "echec" ? "Copie impossible" : contact.telephone}
            </span>
          </button>
        </div>
      )}
    </motion.div>
  );
}
