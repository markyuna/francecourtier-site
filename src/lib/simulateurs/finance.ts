// src/lib/simulateurs/finance.ts
import type {Tone, Verdict} from "@/lib/simulateurs/types";

/** Mensualité d’un prêt amortissable (taux annuel nominal, durée en mois). */
export function monthlyPayment(principal: number, annualRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

/** Capital empruntable pour une mensualité donnée. */
export function principalFromPayment(payment: number, annualRate: number, months: number): number {
  if (payment <= 0 || months <= 0) return 0;
  const r = annualRate / 12;
  if (r === 0) return payment * months;
  return (payment * (1 - Math.pow(1 + r, -months))) / r;
}

const eur = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export function formatEuro(value: number): string {
  return eur.format(Math.round(value)).replace(/ | /g, " ");
}

export function formatPercent(ratio: number, digits = 1): string {
  return `${(ratio * 100).toFixed(digits).replace(".", ",")} %`;
}

export function formatDuration(months: number): string {
  const years = Math.floor(months / 12);
  const rest = Math.round(months % 12);
  if (years === 0) return `${rest} mois`;
  return rest === 0 ? `${years} an${years > 1 ? "s" : ""}` : `${years} an${years > 1 ? "s" : ""} ${rest} mois`;
}

const SEVERITY: Record<Tone, number> = {ok: 0, info: 0, warn: 1, bad: 2};

/** Le verdict global est celui du pire critère. */
export function verdictFromTones(tones: Tone[]): Verdict {
  const worst = tones.reduce<number>((acc, tone) => Math.max(acc, SEVERITY[tone]), 0);
  return worst === 2 ? "difficile" : worst === 1 ? "a-etudier" : "eligible";
}
