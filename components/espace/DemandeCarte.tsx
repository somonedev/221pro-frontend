import Link from "next/link";
import { AlertTriangle, MapPin } from "lucide-react";
import StatutBadge from "@/components/espace/StatutBadge";
import { formaterDate } from "@/lib/format";
import { LIBELLES_METIER, type Demande } from "@/lib/types";

export default function DemandeCarte({ demande }: { demande: Demande }) {
  return (
    <Link
      href={`/espace/demandes/${demande.id}`}
      className="block rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-sky hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-bold">{demande.titre}</h3>
        <StatutBadge statut={demande.statut} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <span className="font-semibold text-ocean">{LIBELLES_METIER[demande.metier]}</span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" /> {demande.quartier}
        </span>
        <span>{formaterDate(demande.creeLe)}</span>
        {demande.urgente && (
          <span className="inline-flex items-center gap-1 font-semibold text-red-600">
            <AlertTriangle className="h-3.5 w-3.5" /> Urgent
          </span>
        )}
      </div>
    </Link>
  );
}