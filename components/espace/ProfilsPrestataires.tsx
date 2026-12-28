"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeCheck, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { useMoi } from "@/components/espace/GardeSession";
import { changerVerificationProfil, getPrestatairesPourAdmin } from "@/lib/api";
import { formaterDate } from "@/lib/format";
import { LIBELLES_METIER, type PrestataireComplet } from "@/lib/types";

type Onglet = "a_verifier" | "verifies";

export default function ProfilsPrestataires() {
  const router = useRouter();
  const moi = useMoi();
  const [profils, setProfils] = useState<PrestataireComplet[] | null>(null);
  const [onglet, setOnglet] = useState<Onglet>("a_verifier");
  const [version, setVersion] = useState(0);
  const [occupe, setOccupe] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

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

  async function changer(profil: PrestataireComplet) {
    setOccupe(profil.id);
    setErreur(null);
    const resultat = await changerVerificationProfil(profil.id, moi.id, !profil.profilVerifie);
    setOccupe(null);
    if ("erreur" in resultat) {
      setErreur(resultat.erreur);
      return;
    }
    setVersion((v) => v + 1);
  }

  const aVerifier = profils?.filter((p) => !p.profilVerifie) ?? [];
  const verifies = profils?.filter((p) => p.profilVerifie) ?? [];
  const affiches = onglet === "a_verifier" ? aVerifier : verifies;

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

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer les profils">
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
            {onglet === "a_verifier" ? "Aucun profil à vérifier." : "Aucun profil vérifié pour le moment."}
          </div>
        )}

        {affiches.map((profil) => (
          <article key={profil.id} className="rounded-3xl border border-line bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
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
              </div>
              <button
                onClick={() => changer(profil)}
                disabled={occupe === profil.id}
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
          </article>
        ))}
      </div>
    </div>
  );
}