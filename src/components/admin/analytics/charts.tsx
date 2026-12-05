// src/components/admin/analytics/charts.tsx
"use client";

// Small, dependency-free chart primitives for the analytics dashboard.
// Specs follow the data-viz method: thin marks, 4px rounded data-ends
// square at the baseline, hairline recessive chrome, hover tooltips that
// never gate a value (every value is also printed or in a table).
import {useState, type ReactNode} from "react";

export const VIZ = {
  series1: "#257de0",
  series2: "#f47230",
  series3: "#00b894",
  wash1: "rgba(37,125,224,0.10)",
  ink: "#191919",
  ink2: "#666666",
  grid: "#e7e7e7",
  axis: "#c2c2c2",
  // Ordinal ramp (validated: one hue, monotone L, visible gaps, light end ≥ 2:1).
  ordinal: ["#0e3d7e", "#1757ac", "#257de0", "#519ced", "#84b9f3"],
  // Sequential bins for the heatmap (blue 100 → 700).
  sequential: ["#cce3fd", "#84b9f3", "#338ced", "#1b64be", "#0e3d7e"],
  empty: "#f3f3f3",
  status: {good: "#0aac23", warning: "#fbb315", critical: "#dc3c3d"},
  upGood: "#006c10",
  downBad: "#b42318",
} as const;

export function Card({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-[28px] border border-neutral-200 bg-white p-5 shadow-sm md:p-6 ${className}`}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-950">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-neutral-500">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({children = "Pas encore de données sur cette période."}: {children?: ReactNode}) {
  return <p className="py-6 text-center text-sm text-neutral-400">{children}</p>;
}

/** Floating tooltip shared by bar rows and heat cells. */
export function useHoverTip() {
  const [tip, setTip] = useState<{x: number; y: number; content: ReactNode} | null>(null);
  const node = tip ? (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs shadow-lg"
      style={{left: tip.x, top: tip.y - 10}}
    >
      {tip.content}
    </div>
  ) : null;
  return {
    node,
    show: (event: {clientX: number; clientY: number}, content: ReactNode) =>
      setTip({x: event.clientX, y: event.clientY, content}),
    showAt: (el: Element, content: ReactNode) => {
      const r = el.getBoundingClientRect();
      setTip({x: r.left + r.width / 2, y: r.top, content});
    },
    hide: () => setTip(null),
  };
}

export type BarRow = {
  key: string;
  label: ReactNode;
  value: number;
  display?: string;
  detail?: ReactNode;
};

/** Ranked horizontal bars, one hue, value printed at the tip. */
export function RankedBars({
  rows,
  color = VIZ.series1,
  max,
  valueLabel = "sessions",
}: {
  rows: BarRow[];
  color?: string;
  max?: number;
  valueLabel?: string;
}) {
  const tip = useHoverTip();
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));

  if (rows.length === 0) return <EmptyState />;

  return (
    <ul className="space-y-3">
      {rows.map((row) => {
        const pct = Math.max(0, Math.min(100, (row.value / top) * 100));
        const content = (
          <>
            <strong className="block text-sm text-neutral-950">
              {row.display ?? row.value.toLocaleString("fr-FR")} {valueLabel}
            </strong>
            <span className="text-neutral-500">{row.label}</span>
            {row.detail ? <span className="mt-1 block text-neutral-500">{row.detail}</span> : null}
          </>
        );
        return (
          <li
            key={row.key}
            tabIndex={0}
            className="group rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
            onPointerMove={(e) => tip.show(e, content)}
            onPointerLeave={tip.hide}
            onFocus={(e) => tip.showAt(e.currentTarget, content)}
            onBlur={tip.hide}
          >
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-neutral-700">{row.label}</span>
              <span className="shrink-0 tabular-nums text-neutral-950">
                {row.display ?? row.value.toLocaleString("fr-FR")}
              </span>
            </div>
            <div className="h-2.5 w-full">
              <div
                className="h-full rounded-r-[4px] transition-[filter] group-hover:brightness-110"
                style={{width: `${pct}%`, minWidth: row.value > 0 ? 3 : 0, background: color}}
              />
            </div>
          </li>
        );
      })}
      {tip.node}
    </ul>
  );
}

/** Tall segmented bar: one whole split into ≤ 6 parts, with legend. */
export function SegmentedBar({
  parts,
  colors,
}: {
  parts: {key: string; label: string; value: number}[];
  colors: readonly string[];
}) {
  const tip = useHoverTip();
  const total = parts.reduce((s, p) => s + p.value, 0);
  if (total === 0) return <EmptyState />;

  return (
    <div>
      <div className="flex h-7 w-full gap-[2px]" role="img" aria-label={parts.map((p) => `${p.label} ${Math.round((p.value / total) * 100)} %`).join(", ")}>
        {parts.map((p, i) => {
          if (p.value === 0) return null;
          const share = (p.value / total) * 100;
          const content = (
            <>
              <strong className="block text-sm text-neutral-950">{Math.round(share)} %</strong>
              <span className="text-neutral-500">
                {p.label} · {p.value.toLocaleString("fr-FR")} sessions
              </span>
            </>
          );
          return (
            <div
              key={p.key}
              tabIndex={0}
              className="flex h-full items-center overflow-hidden rounded-[4px] px-2 text-xs font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
              style={{width: `${share}%`, background: colors[i % colors.length]}}
              onPointerMove={(e) => tip.show(e, content)}
              onPointerLeave={tip.hide}
              onFocus={(e) => tip.showAt(e.currentTarget, content)}
              onBlur={tip.hide}
            >
              {share >= 12 ? `${Math.round(share)} %` : ""}
            </div>
          );
        })}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-600">
        {parts.map((p, i) => (
          <li key={p.key} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{background: colors[i % colors.length]}} />
            {p.label}
            <span className="tabular-nums text-neutral-400">{p.value.toLocaleString("fr-FR")}</span>
          </li>
        ))}
      </ul>
      {tip.node}
    </div>
  );
}

/** Thin meter for a 0–100 share (e.g. scroll depth). */
export function Meter({value, color = VIZ.series1}: {value: number; color?: string}) {
  return (
    <div className="h-1.5 w-full rounded-full" style={{background: "#cce3fd"}}>
      <div className="h-full rounded-full" style={{width: `${Math.min(100, Math.max(0, value))}%`, background: color}} />
    </div>
  );
}
