import { Check } from "lucide-react";
import { formaterDateHeure } from "@/lib/format";
import type { ChangementStatut, StatutDemande } from "@/lib/types";

const ETAPES: { statut: StatutDemande; titre: string; texte: string }[] = [
  { statut: "en_attente", titre: "Demande publiée", texte: "Visible par les prestataires" },
  { statut: "acceptee", titre: "Prise en charge", texte: "Un prestataire a accepté" },
  { statut: "en_cours", titre: "Intervention", texte: "Le prestataire est à l'œuvre" },
  { statut: "terminee", titre: "Clôture", texte: "Fin validée par le client" },
];

export default function FriseStatuts({
  historique,
  statut,
}: {
  historique: ChangementStatut[];
  statut: StatutDemande;
}) {
  const indexActuel = ETAPES.findIndex((e) => e.statut === statut);

  return (
    <ol>
      {ETAPES.map((etape, i) => {
        const terminee = i < indexActuel || (i === indexActuel && statut === "terminee");
        const courante = i === indexActuel && statut !== "terminee";
        const date = historique.find((h) => h.statut === etape.statut)?.date;
        const derniere = i === ETAPES.length - 1;

        return (
          <li
            key={etape.statut}
            aria-current={courante ? "step" : undefined}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {!derniere && (
              <span
                aria-hidden
                className={`absolute left-4 top-8 -ml-px h-[calc(100%-2rem)] w-0.5 ${
                  i < indexActuel ? "bg-ocean" : "bg-line"
                }`}
              />
            )}
            <span
              className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                courante
                  ? "bg-accent text-navy"
                  : terminee
                    ? "bg-ocean text-white"
                    : "bg-line text-muted"
              }`}
            >
              {terminee ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <div className={terminee || courante ? "" : "opacity-60"}>
              <p className="text-sm font-bold">{etape.titre}</p>
              <p className="text-sm text-muted">
                {date ? formaterDateHeure(date) : etape.texte}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}