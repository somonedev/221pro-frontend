"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, BadgeCheck, Loader2, MapPin, Phone, Mail } from "lucide-react";
import FormulaireAvis from "@/components/espace/FormulaireAvis";
import FormulaireSignalement from "@/components/espace/FormulaireSignalement";
import FriseStatuts from "@/components/espace/FriseStatuts";
import NoteEtoiles from "@/components/espace/NoteEtoiles";
import SceneRecherche from "@/components/espace/recherche/SceneRecherche";
import StatutBadge from "@/components/espace/StatutBadge";
import Avatar from "@/components/profil/Avatar";
import { useMoi } from "@/components/espace/GardeSession";
import {
  avancerStatut,
  getAvisDeLaDemande,
  getContactAutrePartie,
  getDemande,
  getNoteMoyenne,
  getProfilPublic,
} from "@/lib/api";
import { formaterDate } from "@/lib/format";
import { LIBELLES_ACTION, peutVoirDemande, verifierTransition } from "@/lib/regles";
import {
  LIBELLES_METIER,
  type Avis,
  type Contact,
  type Demande,
  type ProfilPublic,
} from "@/lib/types";

interface Donnees {
  demande: Demande;
  client: ProfilPublic | null;
  prestataire: ProfilPublic | null;
  note: { moyenne: number | null; nombre: number } | null;
  contact: Contact | null;
  avis: Avis | null;
}

function nomAffiche(profil: ProfilPublic): string {
  return profil.role === "client" && profil.nomStructure ? profil.nomStructure : profil.nom;
}

export default function DetailDemande({ id }: { id: string }) {
  const moi = useMoi();
  // undefined = chargement en cours ; null = demande introuvable ou non accessible
  const [donnees, setDonnees] = useState<Donnees | null | undefined>(undefined);
  const [version, setVersion] = useState(0);
  const [action, setAction] = useState<{ enCours: boolean; erreur: string | null }>({
    enCours: false,
    erreur: null,
  });

  useEffect(() => {
    let annule = false;
    async function charger() {
      const demande = await getDemande(id);
      if (annule) return;
      if (!demande || !peutVoirDemande(demande, moi)) {
        setDonnees(null);
        return;
      }
      const [client, prestataire, note, contact, avis] = await Promise.all([
        getProfilPublic(demande.clientId),
        demande.prestataireId ? getProfilPublic(demande.prestataireId) : Promise.resolve(null),
        demande.prestataireId ? getNoteMoyenne(demande.prestataireId) : Promise.resolve(null),
        getContactAutrePartie(demande.id, moi.id),
        getAvisDeLaDemande(demande.id),
      ]);
      if (!annule) setDonnees({ demande, client, prestataire, note, contact, avis });
    }
    void charger();
    return () => {
      annule = true;
    };
  }, [id, moi, version]);

  // Mise à jour en direct : quand un autre onglet modifie les données (un prestataire
  // accepte, par exemple), le navigateur envoie l'événement « storage » et on recharge.
  useEffect(() => {
    function surChangement(evenement: StorageEvent) {
      if (evenement.key?.startsWith("allopro.v")) setVersion((v) => v + 1);
    }
    window.addEventListener("storage", surChangement);
    return () => window.removeEventListener("storage", surChangement);
  }, []);

  async function franchirEtape() {
    setAction({ enCours: true, erreur: null });
    const resultat = await avancerStatut(id, moi.id);
    if ("erreur" in resultat) {
      setAction({ enCours: false, erreur: resultat.erreur });
      return;
    }
    setAction({ enCours: false, erreur: null });
    setVersion((v) => v + 1); // recharge la demande, le contact et l'interlocuteur
  }

  if (donnees === undefined) return <p className="text-muted">Chargement de la demande…</p>;

  if (donnees === null) {
    return (
      <div className="rounded-3xl border border-line bg-white p-10 text-center">
        <p className="text-lg font-bold">Demande introuvable</p>
        <p className="mt-2 text-muted">Elle n&apos;existe pas, ou vous n&apos;y avez pas accès.</p>
        <Link href="/espace" className="mt-6 inline-block font-semibold text-ocean hover:underline">
          Retour à mon espace
        </Link>
      </div>
    );
  }

  const { demande, client, prestataire, note, contact, avis } = donnees;
  const verdict = verifierTransition(demande, moi);
  const interlocuteur = moi.role === "prestataire" ? client : prestataire;
  const roleInterlocuteur = moi.role === "prestataire" ? "Client" : "Prestataire";

  let attente: string | null = null;
  if (!("prochain" in verdict) && demande.statut !== "terminee" && moi.role !== "admin") {
    attente =
      demande.statut === "en_attente"
        ? "Votre demande est visible par les prestataires concernés. Vous serez informé dès qu'un prestataire l'accepte."
        : demande.statut === "acceptee"
          ? "Le prestataire va démarrer l'intervention."
          : "L'intervention est en cours. Le client validera la fin une fois le travail terminé.";
    if (moi.role === "prestataire" && moi.disponible === false && demande.statut === "en_attente") {
      attente = "Vous êtes indisponible. Repassez disponible depuis votre tableau de bord pour accepter cette demande.";
    } else if (moi.role === "prestataire") {
      attente =
        demande.statut === "en_cours"
          ? "L'intervention est en cours. Le client validera la fin une fois le travail terminé."
          : "Aucune action n'est attendue de votre part pour le moment.";
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href={moi.role === "prestataire" && demande.prestataireId === moi.id ? "/espace/missions" : "/espace"}
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>

      <header className="rounded-3xl border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{demande.titre}</h1>
          <StatutBadge statut={demande.statut} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
          <span className="font-semibold text-ocean">{LIBELLES_METIER[demande.metier]}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" /> {demande.quartier}
          </span>
          <span>Publiée le {formaterDate(demande.creeLe)}</span>
          {demande.urgente && (
            <span className="inline-flex items-center gap-1 font-semibold text-red-600">
              <AlertTriangle className="h-4 w-4" /> Urgent
            </span>
          )}
        </div>
      </header>

      {/* La recherche : visible par le client tant que la mission n'a pas démarré. */}
      {moi.id === demande.clientId &&
        (demande.statut === "en_attente" || demande.statut === "acceptee") && (
          <SceneRecherche key={demande.id} demande={demande} />
        )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <h2 className="font-bold">Description</h2>
            <p className="mt-3 whitespace-pre-line text-muted">{demande.description}</p>
          </section>

          {(("prochain" in verdict) || attente) && (
            <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
              <h2 className="font-bold">Prochaine étape</h2>
              {action.erreur && (
                <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {action.erreur}
                </p>
              )}
              {"prochain" in verdict ? (
                <button
                  onClick={franchirEtape}
                  disabled={action.enCours}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-bold text-navy shadow-lg shadow-accent/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {action.enCours && <Loader2 className="h-5 w-5 animate-spin" />}
                  {LIBELLES_ACTION[verdict.prochain]}
                </button>
              ) : (
                <p className="mt-3 text-muted">{attente}</p>
              )}
            </section>
          )}

          {demande.statut === "terminee" && (
            <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
              <h2 className="font-bold">Avis</h2>
              {avis ? (
                <div className="mt-3">
                  <NoteEtoiles note={avis.note} />
                  {avis.commentaire && <p className="mt-2 text-muted">{avis.commentaire}</p>}
                  <p className="mt-2 text-xs text-muted">
                    Avis vérifié · {formaterDate(avis.creeLe)}
                  </p>
                </div>
              ) : moi.id === demande.clientId ? (
                <div className="mt-3">
                  <p className="mb-4 text-muted">
                    La mission est terminée : partagez votre expérience avec les autres clients.
                  </p>
                  <FormulaireAvis
                    demandeId={demande.id}
                    auteurId={moi.id}
                    onPublie={() => setVersion((v) => v + 1)}
                  />
                </div>
              ) : (
                <p className="mt-3 text-muted">Aucun avis pour le moment.</p>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-line bg-white p-6">
            <h2 className="mb-5 font-bold">Suivi</h2>
            <FriseStatuts historique={demande.historique} statut={demande.statut} />
          </section>

          <section className="rounded-3xl border border-line bg-white p-6">
            <h2 className="font-bold">{roleInterlocuteur}</h2>
            {interlocuteur ? (
              <div className="mt-3">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  <Avatar nom={interlocuteur.nom} photo={interlocuteur.photo} />
                  {nomAffiche(interlocuteur)}
                  {interlocuteur.role === "prestataire" && interlocuteur.profilVerifie && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky/20 px-2 py-0.5 text-xs font-bold text-ocean">
                      <BadgeCheck className="h-3.5 w-3.5" /> Profil vérifié
                    </span>
                  )}
                </p>
                <p className="mt-1 text-sm text-muted">{interlocuteur.quartier}</p>
                {interlocuteur.role === "prestataire" && interlocuteur.metiers.length > 0 && (
                  <p className="mt-1 text-sm text-muted">
                    {interlocuteur.metiers.map((m) => LIBELLES_METIER[m]).join(" · ")}
                  </p>
                )}
                {note && note.moyenne !== null && (
                  <p className="mt-2 flex items-center gap-2 text-sm">
                    <NoteEtoiles note={Math.round(note.moyenne)} taille="h-4 w-4" />
                    <span className="text-muted">
                      {note.moyenne.toLocaleString("fr-FR")} ({note.nombre} avis)
                    </span>
                  </p>
                )}
                {contact ? (
                  <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                    <li className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-ocean" /> {contact.telephone}
                    </li>
                    <li className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-ocean" /> {contact.email}
                    </li>
                  </ul>
                ) : (
                  <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
                    Les coordonnées sont communiquées une fois la demande acceptée.
                  </p>
                )}

                  {moi.role !== "admin" && demande.prestataireId !== null && (
                  <div className="mt-4 border-t border-line pt-4">
                    <FormulaireSignalement auteurId={moi.id} cible={interlocuteur} />
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                Aucun prestataire pour le moment.
                {moi.role === "client" &&
                  " Ses coordonnées vous seront communiquées une fois la demande acceptée."}
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}