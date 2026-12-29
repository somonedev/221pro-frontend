import { initiales } from "@/lib/recherche";

interface Props {
  nom: string;
  photo?: string;
  taille?: string; // classes Tailwind : largeur, hauteur et taille du texte
  fond?: string; // couleur derrière les initiales
}

// La photo si la personne en a une, sinon ses initiales.
export default function Avatar({ nom, photo, taille = "h-11 w-11 text-sm", fond = "bg-ocean" }: Props) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full font-bold text-white ${photo ? "bg-mist" : fond} ${taille}`}>
      {photo ? (
        // Image déjà réduite et stockée dans le navigateur : next/image n'apporterait rien ici.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden>{initiales(nom)}</span>
      )}
    </span>
  );
}
