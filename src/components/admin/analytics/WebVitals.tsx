// src/components/admin/analytics/WebVitals.tsx
"use client";

import {CheckCircle2, AlertTriangle, XCircle} from "lucide-react";
import {EmptyState, VIZ, useHoverTip} from "./charts";
import {formatInt, formatPercent} from "./format";
import type {AnalyticsReport} from "./types";

// Google's thresholds (good ≤ first, poor > second), evaluated at p75.
const METRICS = {
  LCP: {label: "Affichage principal", hint: "Largest Contentful Paint", good: 2500, poor: 4000, unit: "ms"},
  INP: {label: "Réactivité", hint: "Interaction to Next Paint", good: 200, poor: 500, unit: "ms"},
  CLS: {label: "Stabilité visuelle", hint: "Cumulative Layout Shift", good: 0.1, poor: 0.25, unit: ""},
  FCP: {label: "Premier affichage", hint: "First Contentful Paint", good: 1800, poor: 3000, unit: "ms"},
  TTFB: {label: "Réponse du serveur", hint: "Time to First Byte", good: 800, poor: 1800, unit: "ms"},
} as const;

const ORDER = ["LCP", "INP", "CLS", "FCP", "TTFB"] as const;

function formatValue(metric: keyof typeof METRICS, v: number) {
  if (metric === "CLS") return v.toLocaleString("fr-FR", {maximumFractionDigits: 3});
  return v >= 1000 ? `${(v / 1000).toLocaleString("fr-FR", {maximumFractionDigits: 2})} s` : `${Math.round(v)} ms`;
}

export default function WebVitals({vitals}: {vitals: AnalyticsReport["vitals"]}) {
  const tip = useHoverTip();
  const byMetric = new Map(vitals.map((v) => [v.metric, v]));

  if (vitals.length === 0) {
    return <EmptyState>Les mesures de performance apparaîtront après les premières visites.</EmptyState>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {ORDER.map((key) => {
        const def = METRICS[key];
        const v = byMetric.get(key);
        if (!v) {
          return (
            <div key={key} className="rounded-2xl border border-neutral-200 p-4">
              <p className="text-sm font-medium text-neutral-900">{def.label}</p>
              <p className="mt-2 text-sm text-neutral-400">Pas encore de mesure</p>
            </div>
          );
        }

        const status = v.p75 <= def.good ? "good" : v.p75 <= def.poor ? "warning" : "critical";
        const Icon = status === "good" ? CheckCircle2 : status === "warning" ? AlertTriangle : XCircle;
        const statusLabel = status === "good" ? "Bon" : status === "warning" ? "À améliorer" : "Mauvais";
        const parts = [
          {key: "good", label: "Bon", pct: v.good_pct, color: VIZ.status.good},
          {key: "ni", label: "À améliorer", pct: v.ni_pct, color: VIZ.status.warning},
          {key: "poor", label: "Mauvais", pct: v.poor_pct, color: VIZ.status.critical},
        ];

        return (
          <div key={key} className="rounded-2xl border border-neutral-200 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-neutral-900">{def.label}</p>
                <p className="text-xs text-neutral-400">{key} · {def.hint}</p>
              </div>
            </div>
            <p className="mt-3 text-2xl font-semibold text-neutral-950">{formatValue(key, v.p75)}</p>
            <p className="mt-1 flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-neutral-700">
              <Icon className="h-4 w-4 shrink-0" style={{color: VIZ.status[status]}} aria-hidden />
              {statusLabel}
            </p>
            <p className="mt-0.5 text-[11px] text-neutral-400">
              75e centile · {formatInt(v.samples)} mesures
            </p>
            <div
              className="mt-3 flex h-2 w-full gap-[2px]"
              role="img"
              aria-label={parts.map((p) => `${p.label} ${formatPercent(p.pct)}`).join(", ")}
            >
              {parts.map((p) =>
                p.pct > 0 ? (
                  <div
                    key={p.key}
                    className="h-full rounded-full"
                    style={{width: `${p.pct}%`, background: p.color}}
                    onPointerMove={(e) =>
                      tip.show(
                        e,
                        <>
                          <strong className="block text-sm text-neutral-950">{formatPercent(p.pct)}</strong>
                          <span className="text-neutral-500">des visites · {p.label}</span>
                        </>,
                      )
                    }
                    onPointerLeave={tip.hide}
                  />
                ) : null,
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-neutral-500">{formatPercent(v.good_pct)} des visites avec un bon score</p>
          </div>
        );
      })}
      {tip.node}
    </div>
  );
}
