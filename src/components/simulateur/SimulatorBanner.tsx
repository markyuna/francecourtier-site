// src/components/simulateur/SimulatorBanner.tsx
import Link from "next/link";
import {ArrowRight, Calculator} from "lucide-react";

import Container from "@/components/layout/Container";
import type {SimulatorKind} from "@/lib/simulateurs/types";

const COPY: Record<SimulatorKind, {title: string; text: string}> = {
  pret: {
    title: "Votre projet est-il finançable ?",
    text: "Estimez votre mensualité, votre taux d’endettement et votre budget maximal en 2 minutes.",
  },
  rachat: {
    title: "Un rachat de crédit est-il possible pour vous ?",
    text: "Listez vos crédits en cours et découvrez votre nouvelle mensualité estimée.",
  },
  assurance: {
    title: "Combien pourriez-vous économiser ?",
    text: "Comparez votre assurance actuelle à une assurance individuelle adaptée à votre profil.",
  },
};

/** Bandeau d’appel vers /simulateur, placé sur les pages de service. */
export default function SimulatorBanner({kind}: {kind: SimulatorKind}) {
  const copy = COPY[kind];
  return (
    <section className="relative py-8 md:py-10">
      <Container>
        <Link
          href={`/simulateur?type=${kind}`}
          className="group flex flex-col gap-5 rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_65px_rgba(17,17,17,0.09)] sm:flex-row sm:items-center sm:p-8"
        >
          <span className="w-fit rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-3.5 text-white shadow-lg transition duration-500 group-hover:rotate-6 group-hover:scale-110">
            <Calculator size={24} aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block text-[11px] uppercase tracking-[0.18em] text-neutral-500">Simulateur gratuit</span>
            <span className="mt-1 block text-xl font-semibold tracking-[-0.02em] text-neutral-950 sm:text-2xl">{copy.title}</span>
            <span className="mt-1 block text-sm leading-6 text-neutral-600">{copy.text}</span>
          </span>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition group-hover:bg-neutral-800">
            Tester mon éligibilité
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </Link>
      </Container>
    </section>
  );
}
