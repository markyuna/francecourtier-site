// src/components/admin/analytics/AnalyticsDashboard.tsx
"use client";

import Link from "next/link";
import {useEffect, useState, useSyncExternalStore, type ReactNode} from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Lightbulb,
  Minus,
  ShieldCheck,
} from "lucide-react";
import {getRealtime} from "@/app/admin/(protected)/analytics/actions";
import {ANALYTICS_OPTOUT_KEY} from "@/lib/analytics/shared";
import {formatLeadSource, type LeadSourceSummary} from "@/lib/lead-source";
import {Card, EmptyState, RankedBars, SegmentedBar, Meter, VIZ} from "./charts";
import TrafficChart from "./TrafficChart";
import Funnel from "./Funnel";
import Heatmap from "./Heatmap";
import WebVitals from "./WebVitals";
import {
  CHANNEL_LABELS,
  DEVICE_LABELS,
  EVENT_LABELS,
  FUNNEL_LABELS,
  countryFlag,
  countryName,
  delta,
  formatCompact,
  formatDuration,
  formatInt,
  formatPercent,
  pageLabel,
} from "./format";
import {RANGES, type AnalyticsReport, type Kpis, type RangeKey, type Realtime, type SeriesPoint} from "./types";

const PARIS = "Europe/Paris";
const DAYS_LONG = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

// ───────────────────────────── KPI tiles ─────────────────────────────

type KpiDef = {
  key: keyof Kpis;
  label: string;
  format: (v: number) => string;
  /** "rate": show the change in points, not in relative %. */
  kind?: "rate";
  /** Lower is better (bounce rate). */
  inverse?: boolean;
  spark?: keyof Omit<SeriesPoint, "t">;
  hint?: string;
};

const KPI_DEFS: KpiDef[] = [
  {key: "visitors", label: "Visiteurs uniques", format: formatCompact, spark: "visitors", hint: "Visiteurs distincts par jour, sans cookie"},
  {key: "sessions", label: "Sessions", format: formatCompact, spark: "sessions"},
  {key: "pageviews", label: "Pages vues", format: formatCompact, spark: "pageviews"},
  {key: "conversions", label: "Conversions", format: formatInt, spark: "conversions", hint: "Sessions avec un devis ou un message envoyé"},
  {key: "conversion_rate", label: "Taux de conversion", format: (v) => formatPercent(v, 2), kind: "rate"},
  {key: "avg_duration_ms", label: "Durée moyenne", format: formatDuration, hint: "Temps actif (onglet visible) par session"},
  {key: "bounce_rate", label: "Taux de rebond", format: (v) => formatPercent(v), kind: "rate", inverse: true, hint: "Sessions d’une page, < 10 s, sans conversion"},
  {key: "pages_per_session", label: "Pages / session", format: (v) => v.toLocaleString("fr-FR", {maximumFractionDigits: 2})},
];

function DeltaBadge({current, previous, kind, inverse}: {current: number; previous: number; kind?: "rate"; inverse?: boolean}) {
  const diff = kind === "rate" ? current - previous : delta(current, previous);
  if (diff === null) {
    return <span className="text-xs font-medium text-neutral-500">Nouveau</span>;
  }
  const rounded = Math.round(diff * 10) / 10;
  if (rounded === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500">
        <Minus className="h-3.5 w-3.5" aria-hidden /> stable
      </span>
    );
  }
  const up = rounded > 0;
  const good = inverse ? !up : up;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  const text =
    kind === "rate"
      ? `${up ? "+" : "−"}${Math.abs(rounded).toLocaleString("fr-FR")} pt`
      : `${up ? "+" : "−"}${formatPercent(Math.abs(rounded), Math.abs(rounded) < 10 ? 1 : 0)}`;
  return (
    <span
      className="inline-flex items-center gap-0.5 text-xs font-semibold"
      style={{color: good ? VIZ.upGood : VIZ.downBad}}
      title="Par rapport à la période précédente de même durée"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {text}
      <span className="sr-only">{good ? "(amélioration)" : "(dégradation)"}</span>
    </span>
  );
}

function Sparkline({values}: {values: number[]}) {
  if (values.length < 2) return null;
  const max = Math.max(1, ...values);
  const w = 100;
  const h = 28;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - 2 - (v / max) * (h - 4)}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-7 w-full" aria-hidden>
      <polygon points={`0,${h} ${pts.join(" ")} ${w},${h}`} fill={VIZ.wash1} />
      <polyline points={pts.join(" ")} fill="none" stroke={VIZ.series1} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function KpiTile({def, report}: {def: KpiDef; report: AnalyticsReport}) {
  const current = report.kpis[def.key];
  const previous = report.prev_kpis[def.key];
  return (
    <div className="flex flex-col rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm" title={def.hint}>
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">{def.label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-neutral-950 md:text-3xl">{def.format(current)}</p>
      <div className="mt-1 flex items-center gap-2">
        <DeltaBadge current={current} previous={previous} kind={def.kind} inverse={def.inverse} />
        <span className="truncate text-xs text-neutral-400">vs {def.format(previous)}</span>
      </div>
      {def.spark ? (
        <div className="mt-auto pt-3">
          <Sparkline values={report.series.map((p) => p[def.spark!])} />
        </div>
      ) : null}
    </div>
  );
}

// ───────────────────────────── Realtime ─────────────────────────────

function useRealtime(initial: Realtime) {
  const [data, setData] = useState(initial);
  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      if (document.visibilityState !== "visible") return;
      const next = await getRealtime().catch(() => null);
      if (!cancelled && next) setData(next);
    };
    const id = window.setInterval(poll, 30_000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", poll);
    };
  }, []);
  return data;
}

function LiveDot({active}: {active: boolean}) {
  const color = active ? VIZ.status.good : VIZ.axis;
  return (
    <span className="relative flex h-2.5 w-2.5" aria-hidden>
      {active ? <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{background: color}} /> : null}
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{background: color}} />
    </span>
  );
}

function RealtimeCard({data}: {data: Realtime}) {
  return (
    <Card title="En direct" subtitle="Visiteurs actifs ces 5 dernières minutes · actualisé toutes les 30 s">
      <div className="flex items-center gap-3">
        <LiveDot active={data.visitors > 0} />
        <p className="text-4xl font-semibold tabular-nums text-neutral-950">{formatInt(data.visitors)}</p>
        <p className="text-sm text-neutral-500">{data.visitors > 1 ? "visiteurs en ligne" : "visiteur en ligne"}</p>
      </div>
      {data.pages.length > 0 ? (
        <ul className="mt-5 divide-y divide-neutral-100 text-sm">
          {data.pages.map((p) => (
            <li key={p.path} className="flex items-center justify-between gap-3 py-2">
              <span className="truncate text-neutral-700">{pageLabel(p.path)}</span>
              <span className="tabular-nums text-neutral-950">{formatInt(p.visitors)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-neutral-400">Personne sur le site pour le moment.</p>
      )}
    </Card>
  );
}

// ───────────────────────────── Insights ─────────────────────────────

function buildInsights(r: AnalyticsReport): ReactNode[] {
  const out: ReactNode[] = [];
  const {kpis, prev_kpis: prev} = r;
  const b = (s: ReactNode) => <strong className="font-semibold text-neutral-950">{s}</strong>;

  if (kpis.sessions === 0) return out;

  const dv = delta(kpis.visitors, prev.visitors);
  if (dv !== null && Math.abs(dv) >= 5) {
    out.push(
      <>
        Le nombre de visiteurs est {dv > 0 ? "en hausse" : "en baisse"} de {b(formatPercent(Math.abs(dv), 0))} par rapport à la période précédente.
      </>,
    );
  }

  const topChannel = r.channels[0];
  if (topChannel) {
    const share = (topChannel.sessions / kpis.sessions) * 100;
    out.push(
      <>
        {b(CHANNEL_LABELS[topChannel.channel] ?? topChannel.channel)} est la première source de trafic ({formatPercent(share, 0)} des sessions).
      </>,
    );
  }

  const bestChannel = r.channels
    .filter((c) => c.sessions >= 10 && c.conversions > 0)
    .map((c) => ({...c, rate: (c.conversions / c.sessions) * 100}))
    .sort((a, b2) => b2.rate - a.rate)[0];
  if (bestChannel && bestChannel.channel !== topChannel?.channel) {
    out.push(
      <>
        Meilleur taux de conversion : {b(CHANNEL_LABELS[bestChannel.channel] ?? bestChannel.channel)} ({formatPercent(bestChannel.rate)}).
      </>,
    );
  }

  const mobile = r.devices.find((d) => d.name === "mobile");
  if (mobile) {
    const share = (mobile.sessions / kpis.sessions) * 100;
    if (share >= 40) {
      out.push(<>{b(formatPercent(share, 0))} des sessions viennent d’un mobile : l’expérience mobile est prioritaire.</>);
    }
  }

  // Biggest drop in the devis funnel.
  let worst: {label: string; drop: number} | null = null;
  for (let i = 1; i < r.funnel.length; i++) {
    const prevStep = r.funnel[i - 1]!.sessions;
    if (prevStep < 5) continue;
    const drop = ((prevStep - r.funnel[i]!.sessions) / prevStep) * 100;
    if (!worst || drop > worst.drop) worst = {label: FUNNEL_LABELS[r.funnel[i]!.step] ?? r.funnel[i]!.step, drop};
  }
  if (worst && worst.drop >= 20) {
    out.push(
      <>
        Le formulaire de devis perd {b(formatPercent(worst.drop, 0))} des visiteurs avant « {worst.label} ».
      </>,
    );
  }

  const peak = r.heatmap.reduce<AnalyticsReport["heatmap"][number] | null>((a, c) => (!a || c.sessions > a.sessions ? c : a), null);
  if (peak && peak.sessions > 0) {
    out.push(
      <>
        Pic d’activité le {b(`${DAYS_LONG[peak.dow - 1]} vers ${peak.hour} h`)} : le bon moment pour être joignable.
      </>,
    );
  }

  const poorVital = r.vitals.find((v) => v.metric === "LCP" || v.metric === "INP" || v.metric === "CLS" ? v.good_pct < 75 : false);
  if (poorVital) {
    out.push(<>Performance : seulement {b(formatPercent(poorVital.good_pct, 0))} des visites ont un bon score {poorVital.metric}.</>);
  }

  const topPage = r.top_pages[0];
  if (topPage) {
    out.push(<>Page la plus consultée : {b(pageLabel(topPage.path))} ({formatInt(topPage.views)} vues).</>);
  }

  return out.slice(0, 6);
}

// ───────────────────────────── Tables ─────────────────────────────

function Tabs<T extends string>({value, onChange, options}: {value: T; onChange: (v: T) => void; options: {key: T; label: string}[]}) {
  return (
    <div role="tablist" className="inline-flex rounded-full bg-neutral-100 p-1 text-sm">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          role="tab"
          aria-selected={value === o.key}
          onClick={() => onChange(o.key)}
          className={`rounded-full px-3 py-1.5 font-medium transition ${
            value === o.key ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-500 hover:text-neutral-800"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const th = "pb-2 text-left text-xs font-medium uppercase tracking-wide text-neutral-500";
const thNum = `${th} text-right`;
const td = "py-2.5 text-neutral-700";
const tdNum = "py-2.5 text-right tabular-nums text-neutral-950";

function PagesCard({report}: {report: AnalyticsReport}) {
  const [tab, setTab] = useState<"top" | "entry" | "exit">("top");
  return (
    <Card
      title="Pages"
      subtitle="Contenus consultés, points d’entrée et de sortie"
      action={
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            {key: "top", label: "Plus vues"},
            {key: "entry", label: "Entrées"},
            {key: "exit", label: "Sorties"},
          ]}
        />
      }
    >
      <div className="overflow-x-auto">
        {tab === "top" ? (
          report.top_pages.length === 0 ? (
            <EmptyState />
          ) : (
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr>
                  <th className={th}>Page</th>
                  <th className={thNum}>Vues</th>
                  <th className={thNum}>Visiteurs</th>
                  <th className={thNum}>Temps moyen</th>
                  <th className={`${th} w-40 pl-6`}>Défilement moyen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {report.top_pages.map((p) => (
                  <tr key={p.path}>
                    <td className={td}>
                      <span className="block font-medium text-neutral-900">{pageLabel(p.path)}</span>
                      {pageLabel(p.path) !== p.path ? <span className="text-xs text-neutral-400">{p.path}</span> : null}
                    </td>
                    <td className={tdNum}>{formatInt(p.views)}</td>
                    <td className={tdNum}>{formatInt(p.visitors)}</td>
                    <td className={tdNum}>{formatDuration(p.avg_duration_ms)}</td>
                    <td className="py-2.5 pl-6">
                      <div className="flex items-center gap-2">
                        <Meter value={p.avg_scroll} />
                        <span className="w-10 shrink-0 text-right text-xs tabular-nums text-neutral-600">{Math.round(p.avg_scroll)} %</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : tab === "entry" ? (
          report.entry_pages.length === 0 ? (
            <EmptyState />
          ) : (
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr>
                  <th className={th}>Page d’entrée</th>
                  <th className={thNum}>Sessions</th>
                  <th className={thNum}>Rebond</th>
                  <th className={thNum}>Conversions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {report.entry_pages.map((p) => (
                  <tr key={p.path}>
                    <td className={`${td} font-medium text-neutral-900`}>{pageLabel(p.path)}</td>
                    <td className={tdNum}>{formatInt(p.sessions)}</td>
                    <td className={tdNum}>{formatPercent(p.bounce_rate, 0)}</td>
                    <td className={tdNum}>{formatInt(p.conversions)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : (
          <RankedBars
            rows={report.exit_pages.map((p) => ({key: p.path, label: pageLabel(p.path), value: p.sessions}))}
          />
        )}
      </div>
    </Card>
  );
}

function CampaignsTable({rows}: {rows: AnalyticsReport["campaigns"]}) {
  if (rows.length === 0) {
    return (
      <EmptyState>
        Aucune campagne. Ajoutez <code className="rounded bg-neutral-100 px-1">?utm_source=…&amp;utm_campaign=…</code> à vos liens
        (Google Ads, newsletters, réseaux sociaux) pour les suivre ici.
      </EmptyState>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr>
            <th className={th}>Campagne</th>
            <th className={th}>Source / support</th>
            <th className={thNum}>Sessions</th>
            <th className={thNum}>Conv.</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map((c, i) => (
            <tr key={`${c.source}-${c.medium}-${c.campaign}-${i}`}>
              <td className={`${td} font-medium text-neutral-900`}>{c.campaign ?? "—"}</td>
              <td className={td}>
                {c.source ?? "—"} / {c.medium ?? "—"}
              </td>
              <td className={tdNum}>{formatInt(c.sessions)}</td>
              <td className={tdNum}>{formatInt(c.conversions)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LeadSourcesTable({summary}: {summary: LeadSourceSummary | null}) {
  if (!summary) {
    return (
      <EmptyState>
        Appliquez la migration <code className="rounded bg-neutral-100 px-1">20261216000000_lead_source_follow_up.sql</code>{" "}
        dans Supabase pour suivre la provenance des demandes.
      </EmptyState>
    );
  }
  if (summary.totalDevis + summary.totalMessages === 0) {
    return <EmptyState>Aucune demande ni message sur la période.</EmptyState>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr>
            <th className={th}>Provenance</th>
            <th className={thNum}>Demandes d’étude</th>
            <th className={thNum}>Messages</th>
            <th className={thNum}>Acceptées</th>
            <th className={thNum}>Taux d’acceptation</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {summary.rows.map((r) => (
            <tr key={r.source ?? "none"}>
              <td className={`${td} font-medium ${r.source ? "text-neutral-900" : "text-neutral-400"}`}>
                {formatLeadSource(r.source)}
              </td>
              <td className={tdNum}>{formatInt(r.devis)}</td>
              <td className={tdNum}>{formatInt(r.messages)}</td>
              <td className={tdNum}>{formatInt(r.accepted)}</td>
              <td className={tdNum}>{r.devis ? formatPercent((r.accepted / r.devis) * 100) : "—"}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-neutral-200 font-semibold text-neutral-900">
            <td className={td}>Total</td>
            <td className={tdNum}>{formatInt(summary.totalDevis)}</td>
            <td className={tdNum}>{formatInt(summary.totalMessages)}</td>
            <td className={tdNum}>{formatInt(summary.totalAccepted)}</td>
            <td className={tdNum}>
              {summary.totalDevis ? formatPercent((summary.totalAccepted / summary.totalDevis) * 100) : "—"}
            </td>
          </tr>
        </tfoot>
      </table>
      {summary.fromSimulator > 0 ? (
        <p className="mt-3 text-xs text-neutral-500">
          Dont {formatInt(summary.fromSimulator)} demande{summary.fromSimulator > 1 ? "s" : ""} envoyée
          {summary.fromSimulator > 1 ? "s" : ""} depuis le simulateur.
        </p>
      ) : null}
    </div>
  );
}

// ───────────────────────────── Export & opt-out ─────────────────────────────

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportCsv(r: AnalyticsReport, range: RangeKey) {
  const lines: string[] = [];
  const section = (title: string, header: string[], rows: unknown[][]) => {
    lines.push(title, header.join(";"), ...rows.map((row) => row.map(csvCell).join(";")), "");
  };
  section(
    "Indicateurs",
    ["indicateur", "periode", "periode_precedente"],
    KPI_DEFS.map((d) => [d.label, r.kpis[d.key], r.prev_kpis[d.key]]),
  );
  section(
    "Evolution",
    ["date", "visiteurs", "sessions", "pages_vues", "conversions"],
    r.series.map((p) => [p.t, p.visitors, p.sessions, p.pageviews, p.conversions]),
  );
  section(
    "Pages",
    ["page", "vues", "visiteurs", "temps_moyen_s", "defilement_moyen"],
    r.top_pages.map((p) => [p.path, p.views, p.visitors, Math.round(p.avg_duration_ms / 1000), p.avg_scroll]),
  );
  section(
    "Canaux",
    ["canal", "sessions", "visiteurs", "conversions"],
    r.channels.map((c) => [CHANNEL_LABELS[c.channel] ?? c.channel, c.sessions, c.visitors, c.conversions]),
  );
  section("Referents", ["site", "sessions", "conversions"], r.referrers.map((x) => [x.host, x.sessions, x.conversions]));
  section(
    "Campagnes",
    ["source", "support", "campagne", "sessions", "conversions"],
    r.campaigns.map((c) => [c.source, c.medium, c.campaign, c.sessions, c.conversions]),
  );
  section("Pays", ["pays", "sessions", "visiteurs"], r.countries.map((c) => [countryName(c.country), c.sessions, c.visitors]));
  section("Evenements", ["evenement", "nombre", "sessions"], r.events.map((e) => [EVENT_LABELS[e.name] ?? e.name, e.count, e.sessions]));

  // BOM so Excel (FR) opens accents correctly; ";" is its default separator.
  const blob = new Blob(["﻿" + lines.join("\n")], {type: "text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `francecourtier-analytics-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const OPTOUT_EVENT = "fc-analytics-optout";

function subscribeOptOut(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(OPTOUT_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(OPTOUT_EVENT, cb);
  };
}

function OptOutToggle() {
  const optedOut = useSyncExternalStore(
    subscribeOptOut,
    () => {
      try {
        return window.localStorage.getItem(ANALYTICS_OPTOUT_KEY) === "1";
      } catch {
        return false;
      }
    },
    () => true,
  );
  const toggle = () => {
    if (optedOut) window.localStorage.setItem(ANALYTICS_OPTOUT_KEY, "0");
    else window.localStorage.setItem(ANALYTICS_OPTOUT_KEY, "1");
    window.dispatchEvent(new Event(OPTOUT_EVENT));
  };
  return (
    <button type="button" onClick={toggle} className="font-medium text-neutral-700 underline underline-offset-2 hover:text-neutral-950">
      {optedOut ? "Vos visites ne sont pas comptées sur cet appareil (les compter)" : "Vos visites sont comptées sur cet appareil (les exclure)"}
    </button>
  );
}

// ───────────────────────────── Dashboard ─────────────────────────────

const DEVICE_ORDER = ["desktop", "mobile", "tablet"] as const;

export default function AnalyticsDashboard({
  report,
  range,
  leadSources = null,
}: {
  report: AnalyticsReport;
  range: RangeKey;
  leadSources?: LeadSourceSummary | null;
}) {
  const realtime = useRealtime(report.realtime);
  const insights = buildInsights(report);
  const {kpis} = report;

  const dateFmt: Intl.DateTimeFormatOptions = {day: "numeric", month: "short", year: "numeric", timeZone: PARIS};
  const periodLabel =
    range === "24h"
      ? "Dernières 24 heures"
      : `Du ${new Date(report.range.from).toLocaleDateString("fr-FR", dateFmt)} au ${new Date(report.range.to).toLocaleDateString("fr-FR", dateFmt)}`;

  const contactActions = [
    {key: "devis", label: "Demandes d'étude", value: kpis.devis_submits},
    {key: "contact", label: "Messages de contact", value: kpis.contact_submits},
    {key: "phone", label: "Clics sur le téléphone", value: kpis.phone_clicks},
    {key: "email", label: "Clics sur l’email", value: kpis.email_clicks},
  ];

  return (
    <div className="text-neutral-950">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
        {/* Header */}
        <header className="mb-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="sr-only">Analyse du trafic</h2>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-500">
              <span>{periodLabel}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-neutral-700">
                <LiveDot active={realtime.visitors > 0} />
                {formatInt(realtime.visitors)} en ligne
              </span>
            </p>
          </div>

          {/* Filters: one row above the charts */}
          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="Période" className="inline-flex rounded-full border border-neutral-200 bg-white p-1 text-sm shadow-sm">
              {RANGES.map((r) => (
                <Link
                  key={r.key}
                  href={`/admin/analytics?range=${r.key}`}
                  scroll={false}
                  aria-current={r.key === range ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 font-medium transition ${
                    r.key === range ? "bg-neutral-950 text-white" : "text-neutral-600 hover:text-neutral-950"
                  }`}
                >
                  <span className="sm:hidden">{r.short}</span>
                  <span className="hidden sm:inline">{r.label}</span>
                </Link>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => exportCsv(report, range)}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm transition hover:text-neutral-950"
            >
              <Download className="h-4 w-4" aria-hidden /> Exporter CSV
            </button>
          </div>
        </header>

        {/* KPI tiles */}
        <section aria-label="Indicateurs clés" className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {KPI_DEFS.map((def) => (
            <KpiTile key={def.key} def={def} report={report} />
          ))}
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <TrafficChartCard report={report} />
          <RealtimeCard data={realtime} />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Card title="Points clés" subtitle="Lecture automatique de la période" className="lg:col-span-2">
            {insights.length === 0 ? (
              <EmptyState />
            ) : (
              <ul className="space-y-3">
                {insights.map((text, i) => (
                  <li key={i} className="flex gap-3 text-sm leading-relaxed text-neutral-700">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Prises de contact" subtitle="Actions qui génèrent des clients">
            <RankedBars rows={contactActions} valueLabel="" />
          </Card>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card title="Entonnoir du devis" subtitle="Sessions qui atteignent chaque étape du formulaire">
            <Funnel steps={report.funnel} />
          </Card>
          <Card title="Canaux d’acquisition" subtitle="D’où viennent vos visiteurs">
            <RankedBars
              rows={report.channels.map((c) => ({
                key: c.channel,
                label: CHANNEL_LABELS[c.channel] ?? c.channel,
                value: c.sessions,
                detail: `${formatInt(c.conversions)} conversion${c.conversions > 1 ? "s" : ""} · ${formatPercent(
                  c.sessions ? (c.conversions / c.sessions) * 100 : 0,
                )}`,
              }))}
            />
          </Card>
        </div>

        <div className="mt-4">
          <Card
            title="Clients par provenance"
            subtitle="Réponses à « Comment nous avez-vous connus ? » dans les formulaires de la période"
          >
            <LeadSourcesTable summary={leadSources} />
          </Card>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card title="Sites référents" subtitle="Sites externes qui vous envoient du trafic">
            <RankedBars
              rows={report.referrers.map((x) => ({
                key: x.host,
                label: x.host,
                value: x.sessions,
                detail: `${formatInt(x.conversions)} conversion${x.conversions > 1 ? "s" : ""}`,
              }))}
            />
          </Card>
          <Card title="Campagnes" subtitle="Liens marqués avec des paramètres UTM">
            <CampaignsTable rows={report.campaigns} />
          </Card>
        </div>

        <div className="mt-4">
          <PagesCard report={report} />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card title="Pays" subtitle="Localisation approximative (adresse IP non conservée)">
            <RankedBars
              rows={report.countries.map((c) => ({
                key: c.country,
                label: (
                  <>
                    <span className="mr-2" aria-hidden>
                      {countryFlag(c.country)}
                    </span>
                    {countryName(c.country)}
                  </>
                ),
                value: c.sessions,
              }))}
            />
          </Card>
          <Card title="Villes" subtitle="Principales villes des visiteurs">
            <RankedBars
              rows={report.cities.map((c) => ({
                key: `${c.city}-${c.country}`,
                label: (
                  <>
                    <span className="mr-2" aria-hidden>
                      {countryFlag(c.country)}
                    </span>
                    {c.city}
                  </>
                ),
                value: c.sessions,
              }))}
            />
          </Card>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Card title="Appareils" subtitle="Répartition des sessions">
            <SegmentedBar
              parts={DEVICE_ORDER.map((d) => ({
                key: d,
                label: DEVICE_LABELS[d]!,
                value: report.devices.find((x) => x.name === d)?.sessions ?? 0,
              }))}
              colors={[VIZ.series1, VIZ.series2, VIZ.series3]}
            />
          </Card>
          <Card title="Navigateurs">
            <RankedBars rows={report.browsers.map((b) => ({key: b.name, label: b.name, value: b.sessions}))} />
          </Card>
          <Card title="Systèmes">
            <RankedBars rows={report.os.map((o) => ({key: o.name, label: o.name, value: o.sessions}))} />
          </Card>
        </div>

        <div className="mt-4">
          <Card title="Moments de visite" subtitle="Sessions par jour et par heure (heure de Paris)">
            <Heatmap cells={report.heatmap} />
          </Card>
        </div>

        <div className="mt-4">
          <Card title="Performance du site" subtitle="Core Web Vitals mesurés chez vos visiteurs réels (75e centile)">
            <WebVitals vitals={report.vitals} />
          </Card>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card title="Événements" subtitle="Interactions suivies sur le site">
            {report.events.length === 0 ? (
              <EmptyState />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className={th}>Événement</th>
                    <th className={thNum}>Nombre</th>
                    <th className={thNum}>Sessions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {report.events.map((e) => (
                    <tr key={e.name}>
                      <td className={td}>{EVENT_LABELS[e.name] ?? e.name}</td>
                      <td className={tdNum}>{formatInt(e.count)}</td>
                      <td className={tdNum}>{formatInt(e.sessions)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
          <Card title="Boutons « Demander un devis »" subtitle="Pages où le bouton est le plus cliqué">
            <RankedBars rows={report.cta.map((c) => ({key: c.path, label: pageLabel(c.path), value: c.clicks}))} valueLabel="clics" />
          </Card>
        </div>

        <footer className="mt-8 flex flex-col gap-2 rounded-3xl border border-neutral-200 bg-white p-5 text-sm text-neutral-500 md:flex-row md:items-center md:justify-between">
          <p className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" style={{color: VIZ.status.good}} aria-hidden />
            Mesure d’audience sans cookie ni bandeau : identifiants anonymisés renouvelés chaque jour, adresses IP jamais
            stockées, données conservées 13 mois (exemption CNIL).
          </p>
          <OptOutToggle />
        </footer>
      </div>
    </div>
  );
}

function TrafficChartCard({report}: {report: AnalyticsReport}) {
  return (
    <Card
      title="Évolution du trafic"
      subtitle={report.range.bucket === "hour" ? "Par heure (heure de Paris)" : "Par jour (heure de Paris)"}
      className="lg:col-span-2"
    >
      <TrafficChart series={report.series} bucket={report.range.bucket} />
    </Card>
  );
}
