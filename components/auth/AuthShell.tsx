import Link from "next/link";
import { ArrowLeft, BadgeCheck, ClipboardList, PhoneCall, ShieldCheck } from "lucide-react";
import Photo from "@/components/ui/Photo";

const atouts = [
  { icon: ShieldCheck, label: "Profils vérifiés" },
  { icon: ClipboardList, label: "Suivi à chaque étape" },
  { icon: BadgeCheck, label: "Avis vérifiés" },
];

function Logo({ clair = false }: { clair?: boolean }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-2.5 text-xl font-extrabold ${clair ? "text-white" : "text-navy"}`}
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-sky to-ocean text-white">
        <PhoneCall className="h-5 w-5" />
      </span>
      <span>
        Allô<span className={clair ? "text-sky" : "text-ocean"}>Pro</span>
      </span>
    </Link>
  );
}

type Props = {
  titre: string;
  sousTitre: string;
  children: React.ReactNode;
  pied?: React.ReactNode;
};

export default function AuthShell({ titre, sousTitre, children, pied }: Props) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative hidden bg-navy text-white lg:block">
        <div className="sticky top-0 h-screen overflow-hidden">
            <div aria-hidden className="absolute inset-0">
            <Photo
                src="/images/second-hero.jpeg"
                alt=""
                sizes="45vw"
                className="h-full w-full"
                imgClassName="object-[center_20%]"
            />
            <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/70 to-navy/30" />
            </div>
            <div className="relative flex h-full flex-col justify-between p-12">
            <Logo clair />
            <div>
                <p className="max-w-sm text-3xl font-extrabold leading-tight">
                Le bon professionnel, près de chez vous.
                </p>
                <ul className="mt-8 space-y-3 text-white/80">
                {atouts.map(({ icon: Icon, label }) => (
                    <li key={label} className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-sky" />
                    {label}
                    </li>
                ))}
                </ul>
            </div>
            </div>
        </div>
      </aside>

      <main className="flex flex-col bg-mist px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" /> Retour à l&apos;accueil
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-extrabold tracking-tight">{titre}</h1>
          <p className="mt-2 text-muted">{sousTitre}</p>
          <div className="mt-8">{children}</div>
          {pied && <div className="mt-8 text-center text-sm text-muted">{pied}</div>}
        </div>
      </main>
    </div>
  );
}