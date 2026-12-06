// src/components/simulateur/SimulatorLayout.tsx
"use client";

import {useRef, type FormEvent, type ReactNode} from "react";
import {AlertCircle, Calculator} from "lucide-react";

import ResultPanel, {EmptyResult} from "@/components/simulateur/ResultPanel";
import {track} from "@/lib/analytics/client";
import type {SimulationResult, SimulatorKind} from "@/lib/simulateurs/types";

type Props = {
  kind: SimulatorKind;
  children: ReactNode;
  error: string | null;
  result: SimulationResult | null;
  emptyText: string;
  /** Retourne le résultat, ou null si la saisie est invalide. */
  onSimulate: () => SimulationResult | null;
};

export default function SimulatorLayout({kind, children, error, result, emptyText, onSimulate}: Props) {
  const startedRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  function handleInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    track("simulateur_start", {type: kind});
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next = onSimulate();
    if (!next) return;
    track("simulateur_result", {type: kind, verdict: next.verdict});
    // Sur mobile, le résultat est sous le formulaire : on y amène l’utilisateur.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({behavior: "smooth", block: "start"}));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
      <form
        noValidate
        onSubmit={handleSubmit}
        onChangeCapture={handleInteraction}
        onClickCapture={handleInteraction}
        className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur-xl sm:p-8"
      >
        <div className="grid gap-5">{children}</div>

        {error ? (
          <p role="alert" className="mt-6 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="group btn-shine mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-4 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(251,146,60,0.28)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <Calculator size={18} aria-hidden />
          {result ? "Mettre à jour mon résultat" : "Voir mon résultat"}
        </button>
      </form>

      <div ref={resultRef} className="scroll-mt-28 lg:sticky lg:top-28">
        {result ? <ResultPanel result={result} /> : <EmptyResult text={emptyText} />}
      </div>
    </div>
  );
}
