// src/lib/follow-up.ts
// Dates de relance des demandes d’étude, toujours au jour de Paris (YYYY-MM-DD).

const PARIS_DAY = new Intl.DateTimeFormat("en-CA", {timeZone: "Europe/Paris"});

/** Jour courant à Paris, « 2026-12-15 ». */
export function parisToday(now = new Date()): string {
  return PARIS_DAY.format(now);
}

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysBetween(from: string, to: string): number {
  return Math.round(
    (new Date(`${to}T12:00:00Z`).getTime() - new Date(`${from}T12:00:00Z`).getTime()) / 86_400_000,
  );
}

/** Statuts pour lesquels il n’y a plus personne à relancer. */
export const CLOSED_STATUSES = ["cancelled", "archived"];

/**
 * À rappeler : relance prévue aujourd’hui ou en retard, ou nouvelle demande
 * sans relance planifiée (personne ne l’a encore traitée).
 */
export function needsCall(
  item: {status: string; follow_up_on: string | null},
  today = parisToday(),
): boolean {
  if (CLOSED_STATUSES.includes(item.status)) return false;
  if (item.follow_up_on) return item.follow_up_on <= today;
  return item.status === "new";
}

export type FollowUpState = "overdue" | "today" | "soon" | "later";

export function followUpState(isoDate: string, today = parisToday()): FollowUpState {
  const diff = daysBetween(today, isoDate);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff <= 2) return "soon";
  return "later";
}

const SHORT_DATE = new Intl.DateTimeFormat("fr-FR", {day: "numeric", month: "short", timeZone: "UTC"});

export function formatShortDate(isoDate: string): string {
  return SHORT_DATE.format(new Date(`${isoDate}T12:00:00Z`));
}

/** « Relance aujourd’hui », « Relance en retard (12 déc.) », « Relance demain »… */
export function formatFollowUp(isoDate: string, today = parisToday()): string {
  const diff = daysBetween(today, isoDate);
  if (diff < 0) return `Relance en retard (${formatShortDate(isoDate)})`;
  if (diff === 0) return "Relance aujourd’hui";
  if (diff === 1) return "Relance demain";
  return `Relance le ${formatShortDate(isoDate)}`;
}
