import { Droplets, Snowflake, Wrench, Zap } from "lucide-react";
import Photo from "@/components/ui/Photo";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const trades = [
  {
    icon: Droplets,
    title: "Plomberie",
    text: "Fuites, canalisations, installations sanitaires.",
    image: "/images/metiers/plomberie.jpg",
    alt: "Un technicien en combinaison bleue et casquette, bras croisés",
  },
  {
    icon: Zap,
    title: "Électricité",
    text: "Pannes, installations, mises en sécurité.",
    image: "/images/metiers/electricite.jpg",
    alt: "Un électricien casqué intervient sur un tableau électrique",
  },
  {
    icon: Snowflake,
    title: "Climatisation",
    text: "Installation, entretien, dépannage.",
    image: "/images/metiers/climatisation.jpg",
    alt: "Un technicien installe un climatiseur mural en souriant",
  },
  {
    icon: Wrench,
    title: "Réparation d'appareils",
    text: "Électroménager et équipements du quotidien.",
    image: "/images/metiers/reparation.jpg",
    alt: "Un technicien répare un appareil électroménager",
  },
];

export default function Trades() {
  return (
    <section id="metiers" className="scroll-mt-20 bg-navy py-24 text-white">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          dark
          eyebrow="Périmètre pilote"
          title="4 métiers essentiels pour démarrer"
          subtitle="Un cadrage maîtrisé : on valide d'abord la réactivité locale avant d'élargir."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trades.map(({ icon: Icon, title, text, image, alt }, i) => (
            <Reveal key={title} delay={i * 0.1} className="h-full">
              <article className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition duration-300 hover:-translate-y-1 hover:border-sky/40">
                <div className="relative">
                  <Photo
                    src={image}
                    alt={alt}
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3]"
                    imgClassName="transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute -bottom-6 left-6 grid h-12 w-12 place-items-center rounded-xl bg-accent text-navy shadow-lg">
                    <Icon className="h-6 w-6" />
                  </span>
                </div>
                <div className="p-6 pt-10">
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-white/60">{text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <p className="mt-10 text-center text-white/55">
            Zone pilote définie, avec d&apos;autres métiers prévus ensuite :
            menuiserie, peinture, IT, entretien.
          </p>
        </Reveal>
      </div>
    </section>
  );
}