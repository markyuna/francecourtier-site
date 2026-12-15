import type {Metadata} from "next";
import {CheckCircle2, Clock3, Lock} from "lucide-react";

import Container from "@/components/layout/Container";
import DevisForm from "@/components/devis/DevisForm";
import WordReveal from "@/components/home/WordReveal";
import {parseDevisParams} from "@/lib/simulateurs/devis-link";

export const metadata: Metadata = {
  title: "Demande d’étude gratuite",
  description:
    "Décrivez votre projet de financement en quelques minutes : un courtier France Courtier étudie votre dossier gratuitement et vous recontacte.",
  alternates: {canonical: "/devis"},
};

const perks = [
  {icon: CheckCircle2, label: "Étude 100 % gratuite", color: "text-amber-600"},
  {icon: Clock3, label: "Réponse rapide", color: "text-emerald-600"},
  {icon: Lock, label: "Dossier confidentiel", color: "text-sky-600"},
];

export default async function DevisPage({
  searchParams,
}: {
  searchParams: Promise<{[key: string]: string | string[] | undefined}>;
}) {
  const prefill = parseDevisParams(await searchParams);

  return (
    <main className="relative overflow-hidden bg-[linear-gradient(to_bottom,#fffaf5,#fff7f1,#ffffff)] py-12 md:py-16">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute -left-24 top-10 h-80 w-80 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="animate-float-slower absolute right-0 top-32 h-80 w-80 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="animate-float-slow absolute bottom-20 left-1/3 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-12">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-neutral-600 shadow-sm backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            Étude gratuite
          </p>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl md:leading-[1.1]">
            <WordReveal text="Déposez votre dossier simplement et recevez" />{" "}
            <WordReveal
              text="une première étude personnalisée."
              className="text-gradient-animated"
              delay={0.3}
            />
          </h1>

          <p className="mt-5 text-base leading-7 text-neutral-600 md:text-lg">
            Transmettez vos informations et vos documents en toute sécurité pour obtenir
            une analyse rapide de votre projet.
          </p>

          <ul className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {perks.map(({icon: Icon, label, color}) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-full border border-white/70 bg-white/75 px-4 py-2 text-sm text-neutral-700 shadow-sm backdrop-blur"
              >
                <Icon size={16} className={color} />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <DevisForm prefill={prefill} />
      </Container>
    </main>
  );
}
