import Reveal from "./Reveal";

type Props = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
};

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  dark = false,
}: Props) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <span
        className={`text-sm font-bold uppercase tracking-widest ${
          dark ? "text-sky" : "text-ocean"
        }`}
      >
        {eyebrow}
      </span>
      <h2
        className={`mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl ${
          dark ? "text-white" : "text-navy"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-lg ${dark ? "text-white/65" : "text-muted"}`}>
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}