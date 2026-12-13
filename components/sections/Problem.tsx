import { Hammer, Users, X } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const columns = [
  {
    icon: Users,
    tag: "Côté demande",
    title: "Particuliers & structures",
    points: [
      "Recherche basée sur le bouche-à-oreille en cas d'urgence",
      "Échanges informels sans engagement ni traçabilité",
      "Aucune visibilité sur l'avancement de l'intervention",
      "Difficulté à identifier un professionnel sérieux dans son quartier",
    ],
  },
  {
    icon: Hammer,
    tag: "Côté offre",
    title: "Artisans & techniciens",
    points: [
      "Demandes reçues de façon dispersée : appels et messages",
      "Risque d'oublis, de retards et de désorganisation",
      "Visibilité limitée au réseau proche malgré le savoir-faire",
      "Aucun historique pour bâtir une réputation durable",
    ],
  },
];

export default function Problem() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Le constat terrain"
          title="Un besoin réel freiné par l'informel"
          subtitle="Trouver un prestataire fiable près de chez soi et suivre son intervention reste difficile."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {columns.map(({ icon: Icon, tag, title, points }, i) => (
            <Reveal key={tag} delay={i * 0.15} className="h-full">
              <div className="h-full rounded-3xl border border-line bg-mist p-8">
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-sky">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-ocean">
                      {tag}
                    </p>
                    <h3 className="text-xl font-bold">{title}</h3>
                  </div>
                </div>
                <ul className="mt-6 space-y-4">
                  {points.map((p) => (
                    <li key={p} className="flex gap-3 text-muted">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-red-100 text-red-500">
                        <X className="h-3.5 w-3.5" />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-8 rounded-2xl bg-navy px-8 py-6 text-center text-white sm:text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">
              Enjeu central
            </span>
            <p className="mt-1 text-lg font-semibold">
              Créer un cadre simple, traçable et rassurant pour les deux côtés
              du service.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}