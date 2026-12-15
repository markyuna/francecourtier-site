// src/components/simulateur/SimulateurTabs.tsx
"use client";

import {useState} from "react";
import {motion} from "framer-motion";
import {Building2, ShieldCheck, Wallet} from "lucide-react";

import AssuranceSimulator from "@/components/simulateur/AssuranceSimulator";
import PretImmobilierSimulator from "@/components/simulateur/PretImmobilierSimulator";
import RachatCreditSimulator from "@/components/simulateur/RachatCreditSimulator";
import type {SimulatorKind} from "@/lib/simulateurs/types";
import {SimulationEmailContext} from "@/components/simulateur/SimulationLeadForm";
import {cn} from "@/lib/utils";

const TABS = [
  {kind: "pret", label: "Prêt immobilier", eyebrow: "Financement", icon: Building2, accent: "from-amber-400 to-orange-500"},
  {kind: "rachat", label: "Rachat de crédit", eyebrow: "Optimisation", icon: Wallet, accent: "from-emerald-400 to-teal-500"},
  {kind: "assurance", label: "Assurance emprunteur", eyebrow: "Protection", icon: ShieldCheck, accent: "from-sky-400 to-indigo-500"},
] as const satisfies ReadonlyArray<{kind: SimulatorKind; label: string; eyebrow: string; icon: unknown; accent: string}>;

export default function SimulateurTabs({
  initial,
  emailEnabled = false,
}: {
  initial: SimulatorKind;
  /** Le site peut envoyer la simulation par e-mail (expéditeur vérifié). */
  emailEnabled?: boolean;
}) {
  const [active, setActive] = useState<SimulatorKind>(initial);

  function select(kind: SimulatorKind) {
    setActive(kind);
    // Garde l’onglet dans l’URL (partageable) sans déclencher de navigation.
    const url = new URL(window.location.href);
    url.searchParams.set("type", kind);
    window.history.replaceState(null, "", url);
  }

  return (
    <SimulationEmailContext value={emailEnabled}>
      <div role="tablist" aria-label="Choisissez un simulateur" className="grid gap-3 sm:grid-cols-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = tab.kind === active;
          return (
            <button
              key={tab.kind}
              id={`tab-${tab.kind}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${tab.kind}`}
              onClick={() => select(tab.kind)}
              className={cn(
                "relative flex items-center gap-4 overflow-hidden rounded-[1.75rem] border p-4 text-left transition duration-300",
                selected
                  ? "border-white/80 bg-white shadow-[0_18px_50px_rgba(17,17,17,0.09)]"
                  : "border-white/60 bg-white/55 hover:-translate-y-0.5 hover:bg-white/80",
              )}
            >
              {selected ? (
                <motion.span
                  layoutId="simulateur-tab-bar"
                  className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", tab.accent)}
                />
              ) : null}
              <span className={cn("rounded-2xl bg-gradient-to-br p-3 text-white shadow-lg", tab.accent, !selected && "opacity-70")}>
                <Icon size={20} aria-hidden />
              </span>
              <span>
                <span className="block text-[11px] uppercase tracking-[0.18em] text-neutral-500">{tab.eyebrow}</span>
                <span className="mt-0.5 block text-base font-semibold text-neutral-950">{tab.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Les trois simulateurs restent montés pour conserver la saisie en changeant d’onglet. */}
      {TABS.map((tab) => (
        <div
          key={tab.kind}
          id={`panel-${tab.kind}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.kind}`}
          hidden={tab.kind !== active}
          className="mt-8"
        >
          {tab.kind === "pret" ? <PretImmobilierSimulator /> : null}
          {tab.kind === "rachat" ? <RachatCreditSimulator /> : null}
          {tab.kind === "assurance" ? <AssuranceSimulator /> : null}
        </div>
      ))}
    </SimulationEmailContext>
  );
}
