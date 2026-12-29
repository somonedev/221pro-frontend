"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { BadgeCheck, Loader2, Mail, MapPin, Phone, Search, Undo2 } from "lucide-react";
import Avatar from "@/components/profil/Avatar";
import { useMoi } from "@/components/espace/GardeSession";
import { changerVerificationProfil, getPrestatairesPourAdmin } from "@/lib/api";
import { formaterDate } from "@/lib/format";
import { LIBELLES_METIER, METIERS, type Metier, type PrestataireComplet } from "@/lib/types";

type Onglet = "a_verifier" | "verifies";

export default function ProfilsPrestataires() {
  const router = useRouter();
  const moi = useMoi();
  const [profils, setProfils] = useState<PrestataireComplet[] | null>(null);
  const [onglet, setOnglet] = useState<Onglet>("a_verifier");
  const [version, setVersion] = useState(0);
  const [occupe, setOccupe] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [metier, setMetier] = useState<Metier | "tous">("tous");
  const [tampon, setTampon] = useState<string | null>(null); // profil en train d'être tamponné
  const [dernier, setDernier] = useState<PrestataireComplet | null>(null); // pour « Annuler »

  useEffect(() => {
    if (!dernier) return;
    const minuteur = setTimeout(() => setDernier(null), 8000);
    return () => clearTimeout(minuteur);
  }, [dernier]);

  // Cette page est réservée aux administrateurs.
  useEffect(() => {
    if (moi.role !== "admin") router.replace("/espace");
  }, [moi.role, router]);

  useEffect(() => {
    let annule = false;
    async function charger() {
      const liste = await getPrestatairesPourAdmin(moi.id);
      if (!annule) setProfils(liste);
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [moi.id, version]);

  async function changer(profil: PrestataireComplet, annulation = false) {
    setOccupe(profil.id);
    setErreur(null);
    const valider = !profil.profilVerifie;
    if (valider) {
      setTampon(profil.id);
      await new Promise((r) => setTimeout(r, 900)); // le temps de voir le tampon
    }
    const resultat = await changerVerificationProfil(profil.id, moi.id, valider);
    setOccupe(null);
    setTampon(null);
    if ("erreur" in resultat) {
      setErreur(resultat.erreur);
      return;
    }
    setDernier(annulation ? null : resultat.utilisateur);
    setVersion((v) => v + 1);
  }

  const aVerifier = profils?.filter((p) => !p.profilVerifie) ?? [];
  const verifies = profils?.filter((p) => p.profilVerifie) ?? [];
  const terme = recherche.trim().toLowerCase();
  const affiches = (onglet === "a_verifier" ? aVerifier : verifies).filter(
    (p) =>
      (metier === "tous" || p.metiers.includes(metier)) &&
      `${p.nom} ${p.quartier}`.toLowerCase().includes(terme),
  );
  const part = profils?.length ? Math.round((verifies.length / profils.length) * 100) : 0;

  const onglets: { valeur: Onglet; libelle: string; nombre: number }[] = [
    { valeur: "a_verifier", libelle: "À vérifier", nombre: aVerifier.length },
    { valeur: "verifies", libelle: "Vérifiés", nombre: verifies.length },
  ];

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-ocean">Espace administrateur</p>
      <h1 className="mt-1 text-3xl font-extrabold">Profils prestataires</h1>
      <p className="mt-2 text-muted">
        Le badge « Profil vérifié » rassure les clients : ne le donnez qu&apos;après avoir contrôlé
        les informations du prestataire.
      </p>

      <div className="mt-6 rounded-3xl border border-line bg-white p-5">
        <p className="flex justify-between gap-4 font-bold">
          <span>{verifies.length} profils sur {profils?.length ?? "–"} vérifiés</span>
          <span className="text-emerald-600">{part} %</span>
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-linear-to-r from-sky to-emerald-500 transition-[width] duration-1000" style={{ width: `${part}%` }} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Rechercher un prestataire</span>
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Nom ou quartier"
            className="w-full rounded-full border border-line bg-white py-2.5 pl-11 pr-4 text-sm outline-none focus:border-sky focus:ring-2 focus:ring-sky/40"
          />
        </label>
        <select
          value={metier}
          onChange={(e) => setMetier(e.target.value as Metier | "tous")}
          aria-label="Métier"
          className="rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold"
        >
          <option value="tous">Tous les métiers</option>
          {METIERS.map((m) => (
            <option key={m} value={m}>{LIBELLES_METIER[m]}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrer les profils">
        {onglets.map(({ valeur, libelle, nombre }) => (
          <button
            key={valeur}
            onClick={() => setOnglet(valeur)}
            aria-pressed={onglet === valeur}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              onglet === valeur
                ? "border-navy bg-navy text-white"
                : "border-line bg-white text-muted hover:border-sky"
            }`}
          >
            {libelle} ({profils ? nombre : "–"})
          </button>
        ))}
      </div>

      {erreur && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {erreur}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {profils === null && <p className="text-muted">Chargement des profils…</p>}
        {profils !== null && affiches.length === 0 && (
          <div className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">
            {terme || metier !== "tous"
              ? "Aucun profil ne correspond à cette recherche."
              : onglet === "a_verifier" ? "Tous les profils sont vérifiés." : "Aucun profil vérifié pour le moment."}
          </div>
        )}

        <AnimatePresence initial={false}>
        {affiches.map((profil) => (
          <motion.article
            key={profil.id}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 120 }}
            className="relative overflow-hidden rounded-3xl border border-line bg-white p-6"
          >
            {tampon === profil.id && (
              <motion.span
                initial={{ scale: 2.5, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: -12 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 -ml-24 -mt-8 inline-flex w-48 items-center justify-center gap-2 rounded-xl border-4 border-emerald-600 bg-white/90 py-3 text-xl font-extrabold uppercase text-emerald-600"
              >
                <BadgeCheck className="h-6 w-6" /> Vérifié
              </motion.span>
            )}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <Avatar nom={profil.nom} photo={profil.photo} taille="h-14 w-14 text-base" />
                <div>
                <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold">
                  {profil.nom}
                  {profil.profilVerifie && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky/20 px-2 py-0.5 text-xs font-bold text-ocean">
                      <BadgeCheck className="h-3.5 w-3.5" /> Profil vérifié
                    </span>
                  )}
                </h2>
                <p className="mt-1 text-sm font-semibold text-ocean">
                  {profil.metiers.map((m) => LIBELLES_METIER[m]).join(" · ")}
                </p>
                {!profil.photo && <p className="mt-1 text-xs font-semibold text-amber-700">Photo manquante : vérification impossible</p>}
                </div>
              </div>
              <button
                onClick={() => changer(profil)}
                disabled={occupe === profil.id || (!profil.profilVerifie && !profil.photo)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition disabled:opacity-60 ${
                  profil.profilVerifie
                    ? "border border-line text-muted hover:border-red-300 hover:text-red-600"
                    : "bg-accent text-navy shadow-lg shadow-accent/20 hover:brightness-110"
                }`}
              >
                {occupe === profil.id && <Loader2 className="h-4 w-4 animate-spin" />}
                {profil.profilVerifie ? "Retirer la vérification" : "Valider ce profil"}
              </button>
            </div>

            {profil.description && <p className="mt-3 text-muted">{profil.description}</p>}

            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <li className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-ocean" /> {profil.quartier}
              </li>
              <li className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4 text-ocean" /> {profil.telephone}
              </li>
              <li className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-ocean" /> {profil.email}
              </li>
              <li>Inscrit le {formaterDate(profil.creeLe)}</li>
            </ul>
          </motion.article>
        ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {dernier && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            role="status"
            className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center justify-between gap-4 rounded-2xl bg-navy px-5 py-4 text-sm text-white shadow-2xl"
          >
            <span>
              {dernier.profilVerifie ? `${dernier.nom} est vérifié.` : `Vérification retirée à ${dernier.nom}.`}
            </span>
            <button onClick={() => changer(dernier, true)} disabled={occupe !== null} className="inline-flex items-center gap-1.5 font-bold text-accent">
              <Undo2 className="h-4 w-4" /> Annuler
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}