import type { InputHTMLAttributes, ReactNode } from "react";

export const classeChamp = (erreur?: string) =>
  `mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-navy outline-none transition placeholder:text-muted/60 focus:ring-2 ${
    erreur
      ? "border-red-400 focus:border-red-400 focus:ring-red-200"
      : "border-line focus:border-ocean focus:ring-sky/40"
  }`;

export type ChampTexteProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  erreur?: string;
  aide?: string;
  droite?: ReactNode; // élément posé à droite, à l'intérieur du champ (ex. : bouton « œil »)
};

export default function ChampTexte({
  id,
  label,
  erreur,
  aide,
  droite,
  className = "",
  ...reste
}: ChampTexteProps) {
  const idErreur = `${id}-erreur`;
  const idAide = `${id}-aide`;

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={!!erreur}
          aria-describedby={erreur ? idErreur : aide ? idAide : undefined}
          className={`${classeChamp(erreur)} ${className}`}
          {...reste}
        />
        {droite && (
          <div className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2">{droite}</div>
        )}
      </div>
      {erreur ? (
        <p id={idErreur} className="mt-1.5 text-sm text-red-600">
          {erreur}
        </p>
      ) : (
        aide && (
          <p id={idAide} className="mt-1.5 text-sm text-muted">
            {aide}
          </p>
        )
      )}
    </div>
  );
}