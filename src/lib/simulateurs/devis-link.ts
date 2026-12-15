// src/lib/simulateurs/devis-link.ts
// Passage simulateur → /devis via la query string (aucune donnée stockée).
import type {DevisPrefill, ProfileStatus} from "@/lib/simulateurs/types";

export const PROJECT_TYPES = [
  "achat-residence-principale",
  "investissement-locatif",
  "rachat-credit",
  "assurance-emprunteur",
] as const;
export type ProjectTypeValue = (typeof PROJECT_TYPES)[number];

export const PROFESSIONAL_STATUSES = ["salarie", "independant", "fonctionnaire", "retraite"] as const;
export type ProfessionalStatusValue = (typeof PROFESSIONAL_STATUSES)[number];

export function toProfessionalStatus(status: ProfileStatus): ProfessionalStatusValue {
  switch (status) {
    case "fonctionnaire":
      return "fonctionnaire";
    case "retraite":
      return "retraite";
    case "independant":
      return "independant";
    default:
      return "salarie";
  }
}

const NUMERIC_KEYS = ["budget", "downPayment", "monthlyIncome", "monthlyCharges", "borrowersCount"] as const;

export function buildDevisHref(prefill: DevisPrefill): string {
  const params = new URLSearchParams();
  params.set("projectType", prefill.projectType);
  for (const key of NUMERIC_KEYS) {
    const value = prefill[key];
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
      params.set(key, String(Math.round(value)));
    }
  }
  if (prefill.professionalStatus) params.set("professionalStatus", prefill.professionalStatus);
  if (prefill.message) params.set("message", prefill.message.slice(0, 600));
  params.set("from", "simulateur");
  return `/devis?${params.toString()}`;
}

export type DevisInitialValues = {
  projectType?: ProjectTypeValue;
  budget?: string;
  downPayment?: string;
  monthlyIncome?: string;
  monthlyCharges?: string;
  borrowersCount?: string;
  professionalStatus?: ProfessionalStatusValue;
  message?: string;
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Lit et valide (liste blanche) les paramètres reçus par /devis. */
export function parseDevisParams(params: RawParams): DevisInitialValues {
  const out: DevisInitialValues = {};

  const projectType = first(params.projectType);
  if ((PROJECT_TYPES as readonly string[]).includes(projectType ?? "")) {
    out.projectType = projectType as ProjectTypeValue;
  }

  for (const key of ["budget", "downPayment", "monthlyIncome", "monthlyCharges"] as const) {
    const raw = first(params[key]);
    if (raw && /^\d{1,9}$/.test(raw)) out[key] = raw;
  }

  const borrowers = first(params.borrowersCount);
  if (borrowers && ["1", "2", "3"].includes(borrowers)) out.borrowersCount = borrowers;

  const status = first(params.professionalStatus);
  if ((PROFESSIONAL_STATUSES as readonly string[]).includes(status ?? "")) {
    out.professionalStatus = status as ProfessionalStatusValue;
  }

  const message = first(params.message);
  if (message) out.message = message.slice(0, 600);

  return out;
}

/**
 * Chemin /devis pré-rempli, reconstruit à partir d’un pré-remplissage reçu du
 * navigateur : seules les valeurs admises par parseDevisParams sont gardées, et
 * le lien pointe toujours vers ce site (utilisable sans risque dans un e-mail).
 */
export function devisPathFromUntrusted(raw: unknown, extra: Record<string, string> = {}): string {
  const record: RawParams = {};
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value === "string") record[key] = value;
      else if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
        record[key] = String(Math.round(value));
      }
    }
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(parseDevisParams(record))) {
    if (value) params.set(key, value);
  }
  params.set("from", "simulateur");
  for (const [key, value] of Object.entries(extra)) params.set(key, value);
  return `/devis?${params.toString()}`;
}
