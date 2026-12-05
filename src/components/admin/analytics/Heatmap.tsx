// src/components/admin/analytics/Heatmap.tsx
"use client";

import {EmptyState, VIZ, useHoverTip} from "./charts";

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const DAYS_LONG = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

/** Sessions by weekday × hour (Paris time), 5 sequential bins. */
export default function Heatmap({cells}: {cells: {dow: number; hour: number; sessions: number}[]}) {
  const tip = useHoverTip();
  const grid = new Map(cells.map((c) => [`${c.dow}-${c.hour}`, c.sessions]));
  const max = Math.max(0, ...cells.map((c) => c.sessions));

  if (max === 0) return <EmptyState />;

  const bins = VIZ.sequential;
  const colorFor = (v: number) =>
    v === 0 ? VIZ.empty : bins[Math.min(bins.length - 1, Math.floor((v / max) * bins.length - 1e-9))]!;
  const step = max / bins.length;

  // Best slot, for the caption.
  const best = cells.reduce((a, b) => (b.sessions > a.sessions ? b : a), cells[0]!);

  return (
    <div>
      <div className="overflow-x-auto">
        <div className="grid min-w-[560px] grid-cols-[36px_repeat(24,minmax(0,1fr))] gap-[2px]">
          <div />
          {Array.from({length: 24}, (_, h) => (
            <div key={h} className="pb-1 text-center text-[10px] tabular-nums text-neutral-500">
              {h % 3 === 0 ? `${h}h` : ""}
            </div>
          ))}
          {DAYS.map((day, d) => (
            <div key={day} className="contents">
              <div className="flex items-center text-xs text-neutral-500">{day}</div>
              {Array.from({length: 24}, (_, h) => {
                const v = grid.get(`${d + 1}-${h}`) ?? 0;
                const content = (
                  <>
                    <strong className="block text-sm text-neutral-950">{v.toLocaleString("fr-FR")} sessions</strong>
                    <span className="text-neutral-500">
                      {DAYS_LONG[d]} · {h} h – {h + 1} h
                    </span>
                  </>
                );
                return (
                  <div
                    key={h}
                    tabIndex={0}
                    aria-label={`${DAYS_LONG[d]} ${h} heures : ${v} sessions`}
                    className="aspect-square rounded-[3px] outline-none transition hover:ring-2 hover:ring-neutral-900/20 focus-visible:ring-2 focus-visible:ring-neutral-900/40"
                    style={{background: colorFor(v)}}
                    onPointerMove={(e) => tip.show(e, content)}
                    onPointerLeave={tip.hide}
                    onFocus={(e) => tip.showAt(e.currentTarget, content)}
                    onBlur={tip.hide}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
        <p>
          Créneau le plus actif : <strong className="text-neutral-900">{DAYS_LONG[best.dow - 1]} {best.hour} h – {best.hour + 1} h</strong>
        </p>
        <div className="flex items-center gap-1.5" aria-label="Échelle">
          <span>0</span>
          <span className="h-3 w-4 rounded-[3px]" style={{background: VIZ.empty}} />
          {bins.map((c, i) => (
            <span key={c} title={`${Math.ceil(step * i)}–${Math.ceil(step * (i + 1))}`} className="h-3 w-4 rounded-[3px]" style={{background: c}} />
          ))}
          <span>{max.toLocaleString("fr-FR")}</span>
        </div>
      </div>
      {tip.node}
    </div>
  );
}
