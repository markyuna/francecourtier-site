// src/components/admin/analytics/types.ts
// Shape of the jsonb returned by public.analytics_report().

export type Kpis = {
  visitors: number;
  sessions: number;
  pageviews: number;
  avg_duration_ms: number;
  bounce_rate: number;
  pages_per_session: number;
  conversions: number;
  conversion_rate: number;
  devis_submits: number;
  contact_submits: number;
  phone_clicks: number;
  email_clicks: number;
};

export type SeriesPoint = {
  t: string; // local (Europe/Paris) timestamp, no offset
  visitors: number;
  sessions: number;
  pageviews: number;
  conversions: number;
};

export type Realtime = {
  visitors: number;
  pages: {path: string; visitors: number}[];
  at?: string;
};

export type AnalyticsReport = {
  range: {from: string; to: string; bucket: "hour" | "day"; tz: string};
  kpis: Kpis;
  prev_kpis: Kpis;
  series: SeriesPoint[];
  top_pages: {
    path: string;
    views: number;
    visitors: number;
    avg_duration_ms: number;
    avg_scroll: number;
  }[];
  entry_pages: {path: string; sessions: number; bounce_rate: number; conversions: number}[];
  exit_pages: {path: string; sessions: number}[];
  channels: {channel: string; sessions: number; visitors: number; conversions: number}[];
  referrers: {host: string; sessions: number; conversions: number}[];
  campaigns: {
    source: string | null;
    medium: string | null;
    campaign: string | null;
    sessions: number;
    conversions: number;
  }[];
  countries: {country: string; sessions: number; visitors: number}[];
  cities: {city: string; country: string | null; sessions: number}[];
  devices: {name: string; sessions: number}[];
  browsers: {name: string; sessions: number}[];
  os: {name: string; sessions: number}[];
  funnel: {step: string; sessions: number}[];
  events: {name: string; count: number; sessions: number}[];
  cta: {path: string; clicks: number}[];
  heatmap: {dow: number; hour: number; sessions: number}[];
  vitals: {
    metric: "LCP" | "INP" | "CLS" | "FCP" | "TTFB";
    samples: number;
    p75: number;
    good_pct: number;
    ni_pct: number;
    poor_pct: number;
  }[];
  realtime: Realtime;
};

export const RANGES = [
  {key: "24h", label: "24 heures", short: "24 h"},
  {key: "7d", label: "7 jours", short: "7 j"},
  {key: "30d", label: "30 jours", short: "30 j"},
  {key: "90d", label: "90 jours", short: "90 j"},
  {key: "12m", label: "12 mois", short: "12 m"},
] as const;

export type RangeKey = (typeof RANGES)[number]["key"];
