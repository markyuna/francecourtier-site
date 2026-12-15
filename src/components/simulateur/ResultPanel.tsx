// src/components/simulateur/ResultPanel.tsx
"use client";

import Link from "next/link";
import {motion} from "framer-motion";
import {AlertTriangle, ArrowRight, CheckCircle2, Info, XCircle} from "lucide-react";

import {track} from "@/lib/analytics/client";
import {SIMULATEUR_CONFIG} from "@/lib/simulateurs/config";
import {buildDevisHref} from "@/lib/simulateurs/devis-link";
import type {SimulationResult, Tone, Verdict} from "@/lib/simulateurs/types";
import SimulationLeadForm from "@/components/simulateur/SimulationLeadForm";
import {cn} from "@/lib/utils";

const VERDICT_STYLE: Record<Verdict, {badge: string; label: string; ring: string}> = {
  eligible: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    label: "Éligible selon la simulation",
    ring: "from-emerald-400 to-teal-500",
  },
  "a-etudier": {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    label: "À étudier",
    ring: "from-amber-400 to-orange-500",
  },
  difficile: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    label: "Difficile en l’état",
    ring: "from-rose-400 to-pink-500",
  },
};

const TONE_ICON: Record<Tone, {Icon: typeof CheckCircle2; className: string}> = {
  ok: {Icon: CheckCircle2, className: "text-emerald-600"},
  info: {Icon: Info, className: "text-sky-600"},
  warn: {Icon: AlertTriangle, className: "text-amber-600"},
  bad: {Icon: XCircle, className: "text-rose-600"},
};

export default function ResultPanel({result}: {result: SimulationResult}) {
  const style = VERDICT_STYLE[result.verdict];

  return (
    <motion.section
      key={`${result.kind}-${result.headline}-${result.metrics.map((m) => m.value).join("|")}`}
      initial={{opacity: 0, y: 16}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.35, ease: "easeOut"}}
      aria-live="polite"
      className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.07)] backdrop-blur-xl sm:p-8"
    >
      <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", style.ring)} />

      <span className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold", style.badge)}>
        <span className={cn("h-2 w-2 rounded-full bg-gradient-to-r", style.ring)} />
        {style.label}
      </span>

      <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-neutral-950 sm:text-3xl">{result.headline}</h3>
      <p className="mt-2 text-[15px] leading-7 text-neutral-600">{result.summary}</p>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        {result.metrics.map((metric) => (
          <div key={metric.label} className="rounded-2xl border border-black/5 bg-neutral-50/80 p-4">
            <dt className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500">{metric.label}</dt>
            <dd className="mt-1 text-xl font-semibold text-neutral-950">{metric.value}</dd>
            {metric.hint ? <dd className="mt-0.5 text-xs text-neutral-500">{metric.hint}</dd> : null}
          </div>
        ))}
      </dl>

      <ul className="mt-6 space-y-3">
        {result.reasons.map((reason) => {
          const {Icon, className} = TONE_ICON[reason.tone];
          return (
            <li key={reason.text} className="flex gap-3 text-sm leading-6 text-neutral-700">
              <Icon size={18} className={cn("mt-0.5 shrink-0", className)} aria-hidden />
              <span>{reason.text}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 flex flex-col gap-3 border-t border-black/5 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-neutral-600">Un courtier vérifie votre dossier gratuitement.</p>
        <Link
          href={buildDevisHref(result.prefill)}
          onClick={() => track("simulateur_cta", {type: result.kind, verdict: result.verdict})}
          className="group btn-shine inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(17,17,17,0.16)] transition-all duration-300 hover:-translate-y-0.5"
        >
          Recevoir mon étude gratuite
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="mt-6">
        <p className="text-sm text-neutral-600">Pas le temps de remplir la demande d’étude maintenant ?</p>
        <SimulationLeadForm result={result} />
      </div>

      <p className="mt-6 flex gap-2 rounded-2xl bg-neutral-50 p-4 text-xs leading-5 text-neutral-500">
        <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
        <span>
          Simulation indicative et non contractuelle, établie à partir des informations saisies et d’hypothèses
          de marché moyennes ({SIMULATEUR_CONFIG.updatedAt}). Elle ne constitue ni une offre de prêt ni un
          accord de financement ou d’assurance : la décision finale appartient à la banque ou à l’assureur. Un
          crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.
        </span>
      </p>
    </motion.section>
  );
}

export function EmptyResult({text}: {text: string}) {
  return (
    <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-black/10 bg-white/50 p-8 text-center">
      <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-3 text-white shadow-lg">
        <Info size={22} />
      </div>
      <p className="mt-4 max-w-sm text-sm leading-6 text-neutral-600">{text}</p>
    </div>
  );
}
