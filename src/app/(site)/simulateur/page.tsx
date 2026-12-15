import type {Metadata} from "next";
import {CheckCircle2, Clock3, Lock} from "lucide-react";

import Container from "@/components/layout/Container";
import WordReveal from "@/components/home/WordReveal";
import SimulateurTabs from "@/components/simulateur/SimulateurTabs";
import type {SimulatorKind} from "@/lib/simulateurs/types";
import {canEmailClients} from "@/lib/email";

export const metadata: Metadata = {
  title: "Simulateur d’éligibilité | France Courtier",
  description:
    "Prêt immobilier, rachat de crédit ou assurance emprunteur : vérifiez en 2 minutes si votre projet est éligible, avec une estimation de mensualité et d’économies.",
  alternates: {canonical: "/simulateur"},
};

const KINDS: SimulatorKind[] = ["pret", "rachat", "assurance"];

const perks = [
  {icon: Clock3, label: "Résultat en 2 minutes", color: "text-amber-600"},
  {icon: Lock, label: "Rien n’est enregistré sans votre accord", color: "text-sky-600"},
  {icon: CheckCircle2, label: "Sans engagement", color: "text-emerald-600"},
];

export default async function SimulateurPage({
  searchParams,
}: {
  searchParams: Promise<{[key: string]: string | string[] | undefined}>;
}) {
  const {type} = await searchParams;
  const requested = Array.isArray(type) ? type[0] : type;
  const initial = KINDS.find((k) => k === requested) ?? "pret";

  return (
    <main className="relative overflow-hidden bg-[linear-gradient(to_bottom,#fffaf5,#fff7f1,#ffffff)] py-12 md:py-16">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute -left-24 top-10 h-80 w-80 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="animate-float-slower absolute right-0 top-32 h-80 w-80 rounded-full bg-emerald-200/30 blur-3xl" />
        <div className="animate-float-slow absolute bottom-20 left-1/3 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-12">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-neutral-600 shadow-sm backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            Simulateur gratuit
          </p>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl md:leading-[1.1]">
            <WordReveal text="Votre projet est-il" />{" "}
            <WordReveal text="éligible ?" className="text-gradient-animated" delay={0.25} />
          </h1>

          <p className="mt-5 text-base leading-7 text-neutral-600 md:text-lg">
            Choisissez votre besoin, renseignez quelques informations et obtenez une première estimation.
            Un courtier peut ensuite vérifier votre dossier gratuitement.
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

        <SimulateurTabs initial={initial} emailEnabled={canEmailClients()} />
      </Container>
    </main>
  );
}
