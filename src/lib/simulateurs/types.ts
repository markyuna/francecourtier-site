// src/lib/simulateurs/types.ts
import type {ProfessionalStatusValue, ProjectTypeValue} from "@/lib/simulateurs/devis-link";

export type SimulatorKind = "pret" | "rachat" | "assurance";

export type Verdict = "eligible" | "a-etudier" | "difficile";

/** "info" s’affiche mais n’influence pas le verdict. */
export type Tone = "ok" | "info" | "warn" | "bad";

export type Metric = {label: string; value: string; hint?: string};

export type Reason = {tone: Tone; text: string};

/** Données transmises au formulaire de devis. */
export type DevisPrefill = {
  projectType: ProjectTypeValue;
  budget?: number;
  downPayment?: number;
  monthlyIncome?: number;
  monthlyCharges?: number;
  borrowersCount?: number;
  professionalStatus?: ProfessionalStatusValue;
  message: string;
};

export type SimulationResult = {
  kind: SimulatorKind;
  verdict: Verdict;
  headline: string;
  summary: string;
  metrics: Metric[];
  reasons: Reason[];
  prefill: DevisPrefill;
};

export type ProfileStatus = "cdi" | "fonctionnaire" | "retraite" | "cdd" | "independant";

export const PROFILE_STATUS_LABELS: Record<ProfileStatus, string> = {
  cdi: "Salarié en CDI",
  fonctionnaire: "Fonctionnaire",
  retraite: "Retraité",
  cdd: "CDD / intérim",
  independant: "Indépendant / dirigeant",
};

/** Statuts qui demandent généralement une étude plus poussée. */
export const FRAGILE_STATUSES: ProfileStatus[] = ["cdd", "independant"];
