// src/components/admin/analytics/TrafficChart.tsx
"use client";

import {useEffect, useRef, useState, type KeyboardEvent, type PointerEvent} from "react";
import {VIZ} from "./charts";
import {formatBucket, formatCompact, formatInt} from "./format";
import type {SeriesPoint} from "./types";

const METRICS = [
  {key: "visitors", label: "Visiteurs"},
  {key: "sessions", label: "Sessions"},
  {key: "pageviews", label: "Pages vues"},
  {key: "conversions", label: "Conversions"},
] as const;

type MetricKey = (typeof METRICS)[number]["key"];

const PLOT_H = 240;
const AXIS_H = 28;
const PAD = {top: 12, right: 16, left: 44};

function niceMax(value: number): number {
  if (value <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(value));
  const n = value / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

export default function TrafficChart({
  series,
  bucket,
}: {
  series: SeriesPoint[];
  bucket: "hour" | "day";
}) {
  const [metric, setMetric] = useState<MetricKey>("visitors");
  const [showTable, setShowTable] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry!.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const values = series.map((p) => p[metric]);
  const yMax = niceMax(Math.max(0, ...values));
  const innerW = width - PAD.left - PAD.right;
  const n = series.length;
  const x = (i: number) => PAD.left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const y = (v: number) => PAD.top + PLOT_H - (v / yMax) * PLOT_H;

  const pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  const line = n === 0 ? "" : `M${pts.join("L")}`;
  const area = n === 0 ? "" : `M${x(0)},${y(0)}L${pts.join("L")}L${x(n - 1)},${y(0)}Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax);
  const xTickEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(innerW / 90))));
  const peak = values.length ? values.indexOf(Math.max(...values)) : -1;

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / rect.width;
    setActive(Math.min(n - 1, Math.max(0, Math.round(rel * (n - 1)))));
  };

  const onKey = (e: KeyboardEvent<SVGRectElement>) => {
    if (e.key === "ArrowRight") setActive((a) => Math.min(n - 1, (a ?? -1) + 1));
    else if (e.key === "ArrowLeft") setActive((a) => Math.max(0, (a ?? n) - 1));
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const activePoint = active !== null ? series[active] : null;
  const tipLeft = active !== null ? x(active) : 0;
  const metricLabel = METRICS.find((m) => m.key === metric)!.label;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Indicateur" className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-1">
          {METRICS.map((m) => (
            <button
              key={m.key}
              type="button"
              role="radio"
              aria-checked={metric === m.key}
              onClick={() => setMetric(m.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                metric === m.key ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 hover:border-neutral-300 hover:text-neutral-900"
        >
          {showTable ? "Voir le graphique" : "Voir le tableau"}
        </button>
      </div>

      {showTable ? (
        <div className="max-h-[300px] overflow-auto rounded-2xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-2 font-medium">{bucket === "hour" ? "Heure" : "Jour"}</th>
                {METRICS.map((m) => (
                  <th key={m.key} className="px-4 py-2 text-right font-medium">{m.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {series.map((p) => (
                <tr key={p.t} className="border-t border-neutral-100">
                  <td className="px-4 py-2 text-neutral-600">{formatBucket(p.t, bucket, true)}</td>
                  {METRICS.map((m) => (
                    <td key={m.key} className="px-4 py-2 text-right text-neutral-900">{formatInt(p[m.key])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div ref={wrapRef} className="relative w-full min-w-0">
          <svg
            width={width}
            height={PAD.top + PLOT_H + AXIS_H}
            role="img"
            aria-label={`${metricLabel} par ${bucket === "hour" ? "heure" : "jour"}`}
            className="block overflow-visible"
          >
            {yTicks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? VIZ.axis : VIZ.grid} strokeWidth={1} />
                <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={VIZ.ink2} style={{fontVariantNumeric: "tabular-nums"}}>
                  {formatCompact(t)}
                </text>
              </g>
            ))}

            {series.map((p, i) =>
              i % xTickEvery === 0 ? (
                <text key={p.t} x={x(i)} y={PAD.top + PLOT_H + 18} textAnchor="middle" fontSize={11} fill={VIZ.ink2}>
                  {formatBucket(p.t, bucket)}
                </text>
              ) : null,
            )}

            <path d={area} fill={VIZ.wash1} />
            <path d={line} fill="none" stroke={VIZ.series1} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

            {/* Direct label on the peak only. */}
            {peak >= 0 && values[peak]! > 0 && active === null ? (
              <g>
                <circle cx={x(peak)} cy={y(values[peak]!)} r={4} fill={VIZ.series1} stroke="#fff" strokeWidth={2} />
                <text x={x(peak)} y={y(values[peak]!) - 10} textAnchor="middle" fontSize={11} fontWeight={600} fill={VIZ.ink}>
                  {formatInt(values[peak]!)}
                </text>
              </g>
            ) : null}

            {activePoint ? (
              <g pointerEvents="none">
                <line x1={tipLeft} x2={tipLeft} y1={PAD.top} y2={PAD.top + PLOT_H} stroke={VIZ.axis} strokeWidth={1} />
                <circle cx={tipLeft} cy={y(activePoint[metric])} r={5} fill={VIZ.series1} stroke="#fff" strokeWidth={2} />
              </g>
            ) : null}

            <rect
              x={PAD.left}
              y={PAD.top}
              width={Math.max(0, innerW)}
              height={PLOT_H}
              fill="transparent"
              tabIndex={0}
              aria-label="Parcourir les points avec les flèches gauche et droite"
              className="cursor-crosshair outline-none focus-visible:stroke-neutral-300"
              onPointerMove={onMove}
              onPointerLeave={() => setActive(null)}
              onKeyDown={onKey}
              onFocus={() => setActive((a) => a ?? n - 1)}
              onBlur={() => setActive(null)}
            />
          </svg>

          {activePoint ? (
            <div
              role="tooltip"
              className="pointer-events-none absolute top-0 z-10 min-w-[170px] rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs shadow-lg"
              style={{
                left: Math.min(Math.max(tipLeft, 90), width - 90),
                transform: "translate(-50%, 0)",
              }}
            >
              <p className="mb-1.5 font-medium text-neutral-500">{formatBucket(activePoint.t, bucket, true)}</p>
              {METRICS.map((m) => (
                <p key={m.key} className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-neutral-500">
                    {m.key === metric ? <span className="inline-block h-0.5 w-3 rounded" style={{background: VIZ.series1}} /> : <span className="inline-block w-3" />}
                    {m.label}
                  </span>
                  <strong className="tabular-nums text-neutral-950">{formatInt(activePoint[m.key])}</strong>
                </p>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
