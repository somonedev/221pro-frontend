import { Star } from "lucide-react";

export default function NoteEtoiles({ note, taille = "h-5 w-5" }: { note: number; taille?: string }) {
  return (
    <span role="img" aria-label={`Note : ${note} sur 5`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={`${taille} ${n <= note ? "fill-accent text-accent" : "text-line"}`}
        />
      ))}
    </span>
  );
}