import {
  Activity,
  CheckCheck,
  FileText,
  Star,
  UserCheck,
  UserPlus,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const steps = [
  { icon: UserPlus, title: "Inscription ciblée", text: "Compte client ou prestataire selon le besoin." },
  { icon: FileText, title: "Publication du besoin", text: "Problème, lieu et métier requis." },
  { icon: UserCheck, title: "Prise en charge", text: "Un prestataire disponible accepte la demande." },
  { icon: Activity, title: "Suivi en temps réel", text: "Statuts : En attente, Acceptée, En cours." },
  { icon: CheckCheck, title: "Clôture de la mission", text: "Validation de fin d'intervention : Terminée." },
  { icon: Star, title: "Retour d'expérience", text: "Avis vérifié pour renforcer la confiance." },
];

export default function HowItWorks() {
  return (
    <section id="comment-ca-marche" className="scroll-mt-20 bg-mist py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Parcours d'une intervention"
          title="Six étapes, de la demande à l'avis vérifié"
          subtitle="Un cheminement fluide et lisible pour chaque prestation."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={(i % 3) * 0.1} className="h-full">
              <article className="group relative h-full overflow-hidden rounded-2xl border border-line bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10">
                <span className="absolute right-5 top-3 text-6xl font-extrabold text-navy/5 transition group-hover:text-sky/25">
                  0{i + 1}
                </span>
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy text-sky transition group-hover:bg-ocean group-hover:text-white">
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