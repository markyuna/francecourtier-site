// src/components/admin/analytics/format.ts

const intFmt = new Intl.NumberFormat("fr-FR");
const compactFmt = new Intl.NumberFormat("fr-FR", {notation: "compact", maximumFractionDigits: 1});

export function formatInt(value: number): string {
  return intFmt.format(Math.round(value));
}

/** 1 284 / 12,9 k / 4,2 M — for tiles and axis ticks. */
export function formatCompact(value: number): string {
  return Math.abs(value) < 10_000 ? intFmt.format(Math.round(value)) : compactFmt.format(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toLocaleString("fr-FR", {maximumFractionDigits: digits, minimumFractionDigits: 0})} %`;
}

export function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  if (total < 60) return `${total} s`;
  const min = Math.floor(total / 60);
  const sec = total % 60;
  if (min < 60) return sec ? `${min} min ${String(sec).padStart(2, "0")} s` : `${min} min`;
  const h = Math.floor(min / 60);
  return `${h} h ${String(min % 60).padStart(2, "0")}`;
}

/** Signed change vs previous period, or null when there is no baseline. */
export function delta(current: number, previous: number): number | null {
  if (!previous) return current ? null : 0;
  return ((current - previous) / previous) * 100;
}

const PAGE_LABELS: Record<string, string> = {
  "/": "Accueil",
  "/pret-immobilier": "Prêt immobilier",
  "/rachat-credit": "Rachat de crédit",
  "/assurance-emprunteur": "Assurance emprunteur",
  "/devis": "Demande de devis",
  "/contact": "Contact",
  "/a-propos": "À propos",
};

export function pageLabel(path: string): string {
  return PAGE_LABELS[path] ?? path;
}

export const CHANNEL_LABELS: Record<string, string> = {
  direct: "Accès direct",
  organic: "Recherche naturelle",
  paid: "Publicité payante",
  social: "Réseaux sociaux",
  email: "Email",
  referral: "Sites référents",
};

export const DEVICE_LABELS: Record<string, string> = {
  desktop: "Ordinateur",
  mobile: "Mobile",
  tablet: "Tablette",
};

export const EVENT_LABELS: Record<string, string> = {
  devis_step: "Étape du devis franchie",
  devis_submit: "Devis envoyé",
  devis_error: "Erreur d’envoi du devis",
  contact_submit: "Message de contact envoyé",
  simulateur_start: "Simulateur commencé",
  simulateur_result: "Résultat de simulation affiché",
  simulateur_cta: "Simulation → demande d’étude",
  simulateur_lead: "Simulation envoyée / rappel demandé",
  partenaire_submit: "Candidature partenaire envoyée",
  click_phone: "Clic sur le téléphone",
  click_email: "Clic sur l’email",
  cta_devis: "Clic « Demander un devis »",
  outbound: "Lien externe",
};

export const FUNNEL_LABELS: Record<string, string> = {
  visit: "Visite de /devis",
  step_2: "Étape 2 · Situation",
  step_3: "Étape 3 · Documents",
  step_4: "Étape 4 · Coordonnées",
  submit: "Demande envoyée",
};

const regionNames =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(["fr"], {type: "region"})
    : null;

export function countryName(code: string | null): string {
  if (!code || code === "??") return "Inconnu";
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
}

export function countryFlag(code: string | null): string {
  if (!code || !/^[A-Z]{2}$/.test(code)) return "🌐";
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

/** Series timestamps are wall-clock Paris time without offset. */
export function parseLocal(t: string): Date {
  const [d, time = "00:00:00"] = t.split("T");
  const [y, m, day] = d!.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(y!, (m ?? 1) - 1, day, hh, mm);
}

export function formatBucket(t: string, bucket: "hour" | "day", long = false): string {
  const date = parseLocal(t);
  if (bucket === "hour") {
    return long
      ? date.toLocaleString("fr-FR", {weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"})
      : `${String(date.getHours()).padStart(2, "0")} h`;
  }
  return date.toLocaleDateString("fr-FR", long ? {weekday: "long", day: "numeric", month: "long"} : {day: "numeric", month: "short"});
}
