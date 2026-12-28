import { LIBELLES_STATUT, type StatutDemande } from "@/lib/types";

const styles: Record<StatutDemande, string> = {
  en_attente: "bg-accent/15 text-amber-700 ring-accent/40",
  acceptee: "bg-sky/20 text-ocean ring-sky/50",
  en_cours: "bg-ocean/10 text-ocean ring-ocean/30",
  terminee: "bg-emerald-100 text-emerald-700 ring-emerald-300",
};

export default function StatutBadge({ statut }: { statut: StatutDemande }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${styles[statut]}`}
    >
      {LIBELLES_STATUT[statut]}
    </span>
  );
}