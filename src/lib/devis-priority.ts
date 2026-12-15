// src/lib/devis-priority.ts
// Priorité estimée d’une demande d’étude, pour savoir qui rappeler en premier.
// Fonction pure (dashboard + e-mail de notification), calculée à partir des
// seules informations déclarées par le client : c’est un indicateur, pas un
// avis de financement. Les hypothèses (taux, 35 %, reste à vivre…) viennent de
// src/lib/simulateurs/config.ts.

import {SIMULATEUR_CONFIG} from "@/lib/simulateurs/config";
import {formatEuro, formatPercent, monthlyPayment} from "@/lib/simulateurs/finance";

export type PriorityLevel = "haute" | "moyenne" | "basse";

export type PrioritySignal = {
  /** plus : augmente la priorité · minus : la baisse · info : à vérifier, sans effet. */
  tone: "plus" | "minus" | "info";
  text: string;
};

export type DevisPriority = {
  level: PriorityLevel;
  /** 0 à 100. */
  score: number;
  /** Taux d’endettement estimé (après projet pour un achat, actuel pour un rachat). */
  debtRatio: number | null;
  signals: PrioritySignal[];
};

export type DevisPriorityInput = {
  project_type: string | null;
  budget: number | null;
  down_payment: number | null;
  property_found: boolean | null;
  professional_status: string | null;
  monthly_income: number | null;
  monthly_charges: number | null;
  borrowers_count: number | null;
  filesCount: number;
};

/** Durée retenue pour estimer la mensualité d’un achat. */
const PURCHASE_YEARS = 25;

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  haute: "Priorité haute",
  moyenne: "Priorité moyenne",
  basse: "Priorité basse",
};

function positive(value: number | null): number | null {
  return value !== null && Number.isFinite(value) && value > 0 ? value : null;
}

function purchaseRate(years: number) {
  const rates = SIMULATEUR_CONFIG.pret.ratesByYears;
  return (rates.find((r) => years <= r.maxYears) ?? rates[rates.length - 1]).rate;
}

export function getDevisPriority(input: DevisPriorityInput): DevisPriority {
  const P = SIMULATEUR_CONFIG.pret;
  const R = SIMULATEUR_CONFIG.rachat;

  const signals: PrioritySignal[] = [];
  let score = 50;
  let debtRatio: number | null = null;
  /** Plafond du score : un dossier hors normes reste en priorité basse. */
  let cap = 100;

  const add = (points: number, tone: PrioritySignal["tone"], text: string) => {
    score += points;
    signals.push({tone, text});
  };

  const income = positive(input.monthly_income);
  const charges = Math.max(0, input.monthly_charges ?? 0);
  const budget = positive(input.budget);
  const downPayment = Math.max(0, input.down_payment ?? 0);
  const borrowers = Math.max(1, input.borrowers_count ?? 1);
  const type = input.project_type;
  const isPurchase = type === "achat-residence-principale" || type === "investissement-locatif";

  if (isPurchase) {
    if (income && budget) {
      const loan = Math.max(0, budget - downPayment);
      const months = PURCHASE_YEARS * 12;
      const payment =
        monthlyPayment(loan, purchaseRate(PURCHASE_YEARS), months) + (loan * P.insuranceRate) / 12;
      debtRatio = (charges + payment) / income;
      const ratio = formatPercent(debtRatio);

      if (debtRatio <= P.maxDebtRatio) {
        add(20, "plus", `Endettement estimé ${ratio} (≤ 35 %)`);
      } else if (debtRatio <= P.hardDebtRatio) {
        add(-5, "minus", `Endettement estimé ${ratio}, au-dessus de 35 %`);
      } else {
        add(-25, "minus", `Endettement estimé ${ratio} : dossier difficile`);
        cap = 40;
      }

      const livingLeft = income - charges - payment;
      if (livingLeft < P.hardLivingPerBorrower * borrowers) {
        add(-10, "minus", `Reste à vivre faible (${formatEuro(livingLeft)} / mois)`);
      }
    }

    if (budget) {
      const share = downPayment / budget;
      if (share >= 0.1) {
        add(10, "plus", `Apport de ${formatPercent(share, 0)} du budget`);
      } else if (downPayment > 0) {
        signals.push({tone: "info", text: `Apport faible (${formatPercent(share, 0)}) : frais de notaire à financer`});
      } else {
        add(-10, "minus", "Sans apport");
      }
    }

    if (input.property_found === true) {
      add(15, "plus", "Bien trouvé : projet urgent");
    } else if (input.property_found === false) {
      add(-5, "minus", "Bien pas encore trouvé");
    }

    if (type === "investissement-locatif") {
      signals.push({tone: "info", text: "Loyers futurs non pris en compte dans l’endettement"});
    }
  } else if (type === "rachat-credit") {
    if (income) {
      debtRatio = charges / income;
      const ratio = formatPercent(debtRatio);
      if (debtRatio <= R.hardDebtRatio) {
        add(10, "plus", `Endettement actuel ${ratio} : regroupement envisageable`);
      } else {
        add(-15, "minus", `Endettement actuel ${ratio}, très élevé`);
      }
    }
    if (budget && budget > R.maxUnsecuredAmount) {
      signals.push({
        tone: "info",
        text: `Au-delà de ${formatEuro(R.maxUnsecuredAmount)} : garantie hypothécaire probable`,
      });
    }
  } else if (type === "assurance-emprunteur") {
    add(10, "plus", "Changement d’assurance : dossier rapide à traiter");
    if (budget && budget >= 150_000) {
      add(10, "plus", `Capital de ${formatEuro(budget)} : économie potentielle importante`);
    } else if (budget && budget < 50_000) {
      add(-5, "minus", `Capital de ${formatEuro(budget)} : économie limitée`);
    }
  }

  if (type !== "assurance-emprunteur") {
    switch (input.professional_status) {
      case "salarie":
      case "fonctionnaire":
        add(5, "plus", "Situation professionnelle stable");
        break;
      case "independant":
        add(-5, "minus", "Indépendant : bilans à demander");
        break;
      case "retraite":
        signals.push({tone: "info", text: "Retraité : âge en fin de prêt à vérifier"});
        break;
    }
  }

  if (!income) {
    add(-10, "minus", "Revenus non renseignés");
  }

  if (input.filesCount > 0) {
    add(
      10,
      "plus",
      `${input.filesCount} document${input.filesCount > 1 ? "s" : ""} déjà transmis`,
    );
  } else {
    signals.push({tone: "info", text: "Aucun document transmis"});
  }

  score = Math.max(0, Math.min(cap, Math.round(score)));
  const level: PriorityLevel = score >= 70 ? "haute" : score >= 45 ? "moyenne" : "basse";

  return {level, score, debtRatio, signals};
}
