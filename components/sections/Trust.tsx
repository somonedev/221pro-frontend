import { BadgeCheck, ClipboardList, Flag, Lock, Star } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const guarantees = [
  { icon: BadgeCheck, title: "Validation des profils", text: "Vérification des informations avant mise en ligne des prestataires." },
  { icon: Star, title: "Authenticité des évaluations", text: "Avis réservés aux clients ayant clôturé une prestation." },
  { icon: ClipboardList, title: "Clarté des demandes", text: "Formulaire guidé pour éviter les malentendus dès le départ." },
  { icon: Lock, title: "Confidentialité des données", text: "Accès sécurisés et protection des coordonnées personnelles." },
  { icon: Flag, title: "Gestion des signalements", text: "Suivi des incidents et modération depuis l'espace admin." },
];

export default function Trust() {
  return (
    <section id="garanties" className="scroll-mt-20 bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Garanties de confiance"
          title="Cinq leviers pour sécuriser la relation"
          subtitle="La confiance est le cœur du service de proximité."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
          {guarantees.map(({ icon: Icon, title, text }, i) => (
            <Reveal
              key={title}
              delay={(i % 3) * 0.1}
              className={`h-full lg:col-span-2 ${i === 3 ? "lg:col-start-2" : ""}`}
            >
              <article className="group h-full rounded-2xl border border-line bg-mist p-7 transition duration-300 hover:border-sky hover:bg-white hover:shadow-lg">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-ocean shadow-sm transition group-hover:bg-ocean group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}