// src/lib/lead-source.ts
// Provenance d’une demande : réponse à « Comment nous avez-vous connu ? » et
// paramètres UTM lus dans l’URL au moment de l’envoi. Rien n’est stocké sur
// l’appareil du visiteur et rien n’est rapproché des statistiques de
// fréquentation (exemption CNIL de la mesure d’audience).

export const LEAD_SOURCES = [
  {value: "recherche", label: "Recherche sur internet (Google…)"},
  {value: "avis", label: "Avis clients Google"},
  {value: "publicite", label: "Publicité"},
  {value: "reseaux-sociaux", label: "Réseaux sociaux"},
  {value: "recommandation", label: "Recommandation d’un proche"},
  {value: "partenaire", label: "Agent immobilier, notaire ou autre professionnel"},
  {value: "deja-client", label: "Déjà client"},
  {value: "autre", label: "Autre"},
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number]["value"];

/** Libellés courts, pour le dashboard. */
const SHORT_LABELS: Record<LeadSource, string> = {
  recherche: "Recherche internet",
  avis: "Avis Google",
  publicite: "Publicité",
  "reseaux-sociaux": "Réseaux sociaux",
  recommandation: "Recommandation",
  partenaire: "Partenaire professionnel",
  "deja-client": "Déjà client",
  autre: "Autre",
};

export function isLeadSource(value: unknown): value is LeadSource {
  return typeof value === "string" && LEAD_SOURCES.some((s) => s.value === value);
}

export function formatLeadSource(value: string | null): string {
  return isLeadSource(value) ? SHORT_LABELS[value] : "Non renseignée";
}

export type UtmParams = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
};

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;

function cleanUtm(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, 120);
  return trimmed || null;
}

/** UTM d’une URL (côté client) ou d’un objet reçu (côté serveur), nettoyés. */
export function readUtm(source: URLSearchParams | Record<string, unknown>): UtmParams {
  const get = (key: string) =>
    source instanceof URLSearchParams ? source.get(key) : source[key];
  return Object.fromEntries(UTM_KEYS.map((key) => [key, cleanUtm(get(key))])) as UtmParams;
}

/** « google / cpc / printemps » pour l’affichage, ou null. */
export function formatUtm(utm: UtmParams): string | null {
  const parts = UTM_KEYS.map((key) => utm[key]).filter(Boolean);
  return parts.length ? parts.join(" / ") : null;
}

/* ── Synthèse par provenance (onglet Analyse du trafic) ─────────────── */

export type LeadSourceRow = {
  /** null : provenance non renseignée. */
  source: LeadSource | null;
  devis: number;
  messages: number;
  /** Demandes passées au statut « Accepté ». */
  accepted: number;
};

export type LeadSourceSummary = {
  rows: LeadSourceRow[];
  totalDevis: number;
  totalMessages: number;
  totalAccepted: number;
  fromSimulator: number;
};

export function summarizeLeadSources(
  devis: {lead_source: string | null; from_simulator: boolean | null; status: string}[],
  messages: {lead_source: string | null}[],
): LeadSourceSummary {
  const bySource = new Map<LeadSource | null, LeadSourceRow>();
  const row = (value: string | null) => {
    const source = isLeadSource(value) ? value : null;
    let entry = bySource.get(source);
    if (!entry) {
      entry = {source, devis: 0, messages: 0, accepted: 0};
      bySource.set(source, entry);
    }
    return entry;
  };

  for (const item of devis) {
    const entry = row(item.lead_source);
    entry.devis += 1;
    if (item.status === "accepted") entry.accepted += 1;
  }
  for (const item of messages) row(item.lead_source).messages += 1;

  const rows = [...bySource.values()].sort(
    (a, b) =>
      Number(a.source === null) - Number(b.source === null) ||
      b.accepted - a.accepted ||
      b.devis + b.messages - (a.devis + a.messages),
  );

  return {
    rows,
    totalDevis: devis.length,
    totalMessages: messages.length,
    totalAccepted: devis.filter((d) => d.status === "accepted").length,
    fromSimulator: devis.filter((d) => d.from_simulator).length,
  };
}
