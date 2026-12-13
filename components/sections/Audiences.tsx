import { Building2, HardHat, Home } from "lucide-react";
import Photo from "@/components/ui/Photo";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const audiences = [
  {
    icon: Home,
    tag: "Demande",
    title: "Particuliers & ménages",
    text: "Accès rapide à un professionnel fiable près de chez soi, suivi clair et historique conservé.",
    image: "/images/profils/particuliers.jpg",
    alt: "Un homme souriant consulte son téléphone sur son canapé",
  },
  {
    icon: HardHat,
    tag: "Offre",
    title: "Artisans & techniciens",
    text: "Visibilité de quartier accrue, demandes centralisées sans oubli et réputation vérifiée.",
    image: "/images/profils/artisans.jpg",
    alt: "Une artisane en gilet jaune consulte une tablette",
    position: "object-[center_25%]",
  },
  {
    icon: Building2,
    tag: "Organisation",
    title: "Petites structures",
    text: "Planification simplifiée et suivi rigoureux des besoins courants d'entretien et de dépannage.",
    image: "/images/profils/structures.jpg",
    alt: "Un responsable souriant penché sur son bureau",
  },
];

export default function Audiences() {
  return (
    <section id="pour-qui" className="scroll-mt-20 bg-mist py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Utilisateurs concernés"
          title="Une valeur claire pour chaque profil"
          subtitle="Trois cibles complémentaires réunies sur une même plateforme."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {audiences.map(({ icon: Icon, tag, title, text, image, alt, position }, i) => (
            <Reveal key={title} delay={i * 0.12} className="h-full">
              <article className="group h-full overflow-hidden rounded-3xl border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10">
                <div className="relative">
                  <Photo
                    src={image}
                    alt={alt}
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    className="aspect-[16/10]"
                    imgClassName={`${position ?? ""} transition duration-500 group-hover:scale-105`}
                  />
                  <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-widest text-ocean backdrop-blur">
                    {tag}
                  </span>
                  <span className="absolute -bottom-7 right-6 grid h-14 w-14 place-items-center rounded-2xl bg-navy text-sky shadow-lg">
                    <Icon className="h-7 w-7" />
                  </span>
                </div>
                <div className="p-8 pt-10">
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="mt-3 text-muted">{text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}