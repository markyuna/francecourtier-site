// src/components/admin/analytics/Funnel.tsx
"use client";

import {EmptyState, VIZ, useHoverTip} from "./charts";
import {FUNNEL_LABELS, formatInt, formatPercent} from "./format";

/** Devis form funnel: one bar per stage, darkest = first stage. */
export default function Funnel({steps}: {steps: {step: string; sessions: number}[]}) {
  const tip = useHoverTip();
  const start = steps[0]?.sessions ?? 0;

  if (start === 0) {
    return <EmptyState>Aucune visite de la page devis sur cette période.</EmptyState>;
  }

  return (
    <div>
      <ol className="space-y-4">
        {steps.map((s, i) => {
          const ofStart = (s.sessions / start) * 100;
          const prev = i > 0 ? steps[i - 1]!.sessions : null;
          const drop = prev ? ((prev - s.sessions) / prev) * 100 : null;
          const label = FUNNEL_LABELS[s.step] ?? s.step;
          const content = (
            <>
              <strong className="block text-sm text-neutral-950">{formatInt(s.sessions)} sessions</strong>
              <span className="text-neutral-500">
                {label} · {formatPercent(ofStart, 0)} du départ
              </span>
              {drop !== null && drop > 0 ? (
                <span className="mt-1 block text-neutral-500">−{formatPercent(drop, 0)} vs étape précédente</span>
              ) : null}
            </>
          );
          return (
            <li
              key={s.step}
              tabIndex={0}
              className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
              onPointerMove={(e) => tip.show(e, content)}
              onPointerLeave={tip.hide}
              onFocus={(e) => tip.showAt(e.currentTarget, content)}
              onBlur={tip.hide}
            >
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span className="text-neutral-700">
                  <span className="mr-2 tabular-nums text-neutral-400">{i + 1}</span>
                  {label}
                </span>
                <span className="shrink-0 tabular-nums">
                  <span className="font-medium text-neutral-950">{formatInt(s.sessions)}</span>
                  <span className="ml-2 text-neutral-500">{formatPercent(ofStart, 0)}</span>
                </span>
              </div>
              <div className="h-4 w-full">
                <div
                  className="h-full rounded-r-[4px]"
                  style={{
                    width: `${Math.max(ofStart, s.sessions > 0 ? 1 : 0)}%`,
                    background: VIZ.ordinal[Math.min(i, VIZ.ordinal.length - 1)],
                  }}
                />
              </div>
              {drop !== null && drop > 0 ? (
                <p className="mt-1 text-xs text-neutral-500">−{formatPercent(drop, 0)} d’abandon depuis l’étape précédente</p>
              ) : null}
            </li>
          );
        })}
      </ol>
      {tip.node}
    </div>
  );
}
