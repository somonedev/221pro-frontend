"use client";

import { AnimatePresence, motion } from "motion/react";
import { BadgeCheck, Camera, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import Avatar from "@/components/profil/Avatar";
import { modifierPhoto } from "@/lib/api";
import { preparerPhoto } from "@/lib/image";
import type { Utilisateur } from "@/lib/types";

const OuvrirContext = createContext<() => void>(() => {});

// Fenêtre « Ma photo » : accessible depuis n'importe quel endroit de l'espace.
export function PhotoProfilProvider({ children }: { children: React.ReactNode }) {
  const [ouverte, setOuverte] = useState(false);
  const { utilisateur } = useAuth();
  return (
    <OuvrirContext.Provider value={() => setOuverte(true)}>
      {children}
      {ouverte && utilisateur && <Fenetre moi={utilisateur} fermer={() => setOuverte(false)} />}
    </OuvrirContext.Provider>
  );
}

// Avatar cliquable, avec une petite pastille « appareil photo ».
export function BoutonPhoto({ moi, taille }: { moi: Utilisateur; taille?: string }) {
  const ouvrir = useContext(OuvrirContext);
  return (
    <button type="button" onClick={ouvrir} aria-label="Modifier ma photo de profil" title="Modifier ma photo" className="group relative shrink-0 rounded-full">
      <Avatar nom={moi.nom} photo={moi.photo} taille={taille} />
      <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-accent text-navy transition group-hover:scale-125">
        <Camera className="h-3 w-3" />
      </span>
    </button>
  );
}

// Proposition affichée tant que la personne n'a pas de photo.
export function InvitationPhoto({ moi }: { moi: Utilisateur }) {
  const ouvrir = useContext(OuvrirContext);
  const [ignoree, setIgnoree] = useState<string | null>(null);
  const cle = `allopro.photo-ignoree.${moi.id}`;

  useEffect(() => {
    let memo: string | null = null;
    try {
      memo = window.localStorage.getItem(cle);
    } catch {
      // stockage indisponible : on affichera la proposition
    }
    const minuteur = setTimeout(() => setIgnoree(memo ? moi.id : ""), 0);
    return () => clearTimeout(minuteur);
  }, [cle, moi.id]);

  if (moi.photo || moi.role === "admin" || ignoree === null || ignoree === moi.id) return null;
  const prestataire = moi.role === "prestataire";

  function ignorer() {
    try {
      window.localStorage.setItem(cle, "1");
    } catch {
      // rien à faire
    }
    setIgnoree(moi.id);
  }

  return (
    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-wrap items-center gap-4 rounded-3xl border border-accent/50 bg-accent/10 p-5">
      <span className="relative grid h-12 w-12 shrink-0 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent/40 motion-reduce:hidden" />
        <span className="relative grid h-12 w-12 place-items-center rounded-full bg-accent text-navy">
          <Camera className="h-6 w-6" />
        </span>
      </span>
      <div className="min-w-52 flex-1">
        <p className="font-extrabold">{prestataire ? "Montrez qui vous êtes" : "Ajoutez une photo de profil"}</p>
        <p className="text-sm text-muted">
          {prestataire
            ? "Une photo inspire confiance. Elle est nécessaire pour obtenir le badge « Profil vérifié »."
            : "Facultatif : le prestataire vous reconnaîtra plus facilement."}
        </p>
      </div>
      <button onClick={ouvrir} className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-navy transition hover:scale-105">
        Ajouter ma photo
      </button>
      <button onClick={ignorer} className="text-sm font-semibold text-muted underline">
        {prestataire ? "Plus tard" : "Ignorer"}
      </button>
    </motion.div>
  );
}

function Fenetre({ moi, fermer }: { moi: Utilisateur; fermer: () => void }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const { actualiser } = useAuth();
  const [apercu, setApercu] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    if (!dialogue.current?.open) dialogue.current?.showModal();
  }, []);

  async function choisir(evenement: React.ChangeEvent<HTMLInputElement>) {
    const fichier = evenement.target.files?.[0];
    evenement.target.value = ""; // pour pouvoir rechoisir la même image
    if (!fichier) return;
    setErreur(null);
    try {
      setApercu(await preparerPhoto(fichier));
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Image illisible.");
    }
  }

  async function enregistrer(photo: string | null) {
    setEnCours(true);
    setErreur(null);
    const resultat = await modifierPhoto(moi.id, photo);
    setEnCours(false);
    if ("erreur" in resultat) {
      setErreur(resultat.erreur);
      return;
    }
    await actualiser();
    fermer();
  }

  const verifie = moi.role === "prestataire" && moi.profilVerifie;

  return (
    <dialog ref={dialogue} onClose={fermer} aria-labelledby="titre-photo" className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-3xl bg-white p-0 text-navy shadow-2xl backdrop:bg-navy/60 backdrop:backdrop-blur-sm">
      <div className="p-6 text-center">
        <div className="flex items-center justify-between">
          <h2 id="titre-photo" className="text-lg font-extrabold">Ma photo de profil</h2>
          <button onClick={fermer} aria-label="Fermer" className="rounded-full p-2 hover:bg-mist">
            <X className="h-5 w-5" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={apercu ?? moi.photo ?? "vide"} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 flex justify-center">
            <Avatar nom={moi.nom} photo={apercu ?? moi.photo} taille="h-36 w-36 text-4xl ring-4 ring-sky/40" />
          </motion.div>
        </AnimatePresence>

        {moi.role === "prestataire" && (
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted">
            <BadgeCheck className="h-4 w-4 shrink-0 text-ocean" />
            {verifie ? "Profil vérifié : vous pouvez changer de photo, pas la retirer." : "Nécessaire pour le badge « Profil vérifié »."}
          </p>
        )}
        {erreur && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-600">{erreur}</p>}

        {/* Sur téléphone : galerie ou appareil photo ; sur ordinateur : l'explorateur de fichiers. */}
        <input ref={champ} type="file" accept="image/*" onChange={choisir} className="sr-only" tabIndex={-1} aria-hidden />
        <div className="mt-5 space-y-3">
          {apercu && (
            <button onClick={() => enregistrer(apercu)} disabled={enCours} className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-bold text-navy disabled:opacity-60">
              {enCours && <Loader2 className="h-4 w-4 animate-spin" />} Enregistrer
            </button>
          )}
          <button onClick={() => champ.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-full border border-line px-6 py-3 font-semibold transition hover:border-sky">
            <ImagePlus className="h-5 w-5" /> {apercu || moi.photo ? "Choisir une autre image" : "Choisir une image"}
          </button>
          {moi.photo && !apercu && !verifie && (
            <button onClick={() => enregistrer(null)} disabled={enCours} className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600">
              <Trash2 className="h-4 w-4" /> Retirer ma photo
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
