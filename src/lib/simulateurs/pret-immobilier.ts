// src/lib/simulateurs/pret-immobilier.ts
import {SIMULATEUR_CONFIG} from "@/lib/simulateurs/config";
import {toProfessionalStatus} from "@/lib/simulateurs/devis-link";
import {
  formatEuro,
  formatPercent,
  monthlyPayment,
  principalFromPayment,
  verdictFromTones,
} from "@/lib/simulateurs/finance";
import {
  FRAGILE_STATUSES,
  PROFILE_STATUS_LABELS,
  type ProfileStatus,
  type Reason,
  type SimulationResult,
} from "@/lib/simulateurs/types";

export type PretInput = {
  purpose: "residence-principale" | "investissement";
  condition: "ancien" | "neuf";
  price: number;
  downPayment: number;
  years: number;
  monthlyIncome: number;
  monthlyCharges: number;
  borrowers: number;
  status: ProfileStatus;
};

const C = SIMULATEUR_CONFIG.pret;

export function rateForYears(years: number): number {
  const band = C.ratesByYears.find((b) => years <= b.maxYears);
  return (band ?? C.ratesByYears[C.ratesByYears.length - 1]).rate;
}

export function maxYears(condition: PretInput["condition"]): number {
  return condition === "neuf" ? C.maxYearsNew : C.maxYearsExisting;
}

export function validatePret(input: PretInput): string | null {
  if (!(input.price > 0)) return "Indiquez le prix du bien.";
  if (!(input.monthlyIncome > 0)) return "Indiquez vos revenus mensuels nets.";
  if (input.downPayment < 0 || input.monthlyCharges < 0) return "Les montants ne peuvent pas être négatifs.";
  if (input.downPayment > input.price * 1.2) return "L’apport semble supérieur au prix du bien.";
  return null;
}

export function simulatePret(input: PretInput): SimulationResult {
  const months = input.years * 12;
  const rate = rateForYears(input.years);
  const notaryRate = input.condition === "neuf" ? C.notaryFeesNew : C.notaryFeesExisting;
  const notaryFees = input.price * notaryRate;
  const loan = Math.max(0, input.price + notaryFees - input.downPayment);

  const insuranceMonthly = (loan * C.insuranceRate) / 12;
  const payment = monthlyPayment(loan, rate, months) + insuranceMonthly;
  const debtRatio = (payment + input.monthlyCharges) / input.monthlyIncome;
  const livingLeft = input.monthlyIncome - input.monthlyCharges - payment;
  const livingPerBorrower = livingLeft / Math.max(1, input.borrowers);

  // Capacité d’emprunt au taux d’endettement de référence (assurance incluse).
  const maxPayment = Math.max(0, input.monthlyIncome * C.maxDebtRatio - input.monthlyCharges);
  const effectiveRate = rate + C.insuranceRate;
  const capacity = principalFromPayment(maxPayment, effectiveRate, months);
  const maxBudget = (capacity + input.downPayment) / (1 + notaryRate);

  const reasons: Reason[] = [];

  if (loan === 0) {
    reasons.push({tone: "ok", text: "Votre apport couvre le prix et les frais : aucun financement n’est nécessaire."});
  } else if (debtRatio <= C.maxDebtRatio) {
    reasons.push({
      tone: "ok",
      text: `Taux d’endettement de ${formatPercent(debtRatio)} : sous le seuil de référence de ${formatPercent(C.maxDebtRatio, 0)}.`,
    });
  } else if (debtRatio <= C.hardDebtRatio) {
    reasons.push({
      tone: "warn",
      text: `Taux d’endettement de ${formatPercent(debtRatio)} : au-dessus de ${formatPercent(C.maxDebtRatio, 0)}. Possible avec une dérogation bancaire, à étudier.`,
    });
  } else {
    reasons.push({
      tone: "bad",
      text: `Taux d’endettement de ${formatPercent(debtRatio)} : trop élevé. Il faudrait réduire le montant, allonger la durée ou augmenter l’apport.`,
    });
  }

  if (loan > 0) {
    if (input.downPayment >= notaryFees) {
      reasons.push({tone: "ok", text: "Votre apport couvre au moins les frais de notaire estimés."});
    } else {
      reasons.push({
        tone: "warn",
        text: `Votre apport ne couvre pas les frais de notaire estimés (${formatEuro(notaryFees)}). Les banques demandent en général qu’il les couvre.`,
      });
    }

    if (livingPerBorrower >= C.minLivingPerBorrower) {
      reasons.push({tone: "ok", text: `Reste à vivre estimé de ${formatEuro(livingLeft)} par mois : confortable.`});
    } else if (livingPerBorrower >= C.hardLivingPerBorrower) {
      reasons.push({tone: "warn", text: `Reste à vivre estimé de ${formatEuro(livingLeft)} par mois : un peu juste.`});
    } else {
      reasons.push({tone: "bad", text: `Reste à vivre estimé de ${formatEuro(livingLeft)} par mois : insuffisant.`});
    }
  }

  if (FRAGILE_STATUSES.includes(input.status)) {
    reasons.push({
      tone: "warn",
      text:
        input.status === "cdd"
          ? "Un contrat CDD ou intérim demande une étude approfondie (ancienneté, stabilité des revenus)."
          : "Les revenus d’indépendant sont étudiés sur 2 à 3 bilans : le dossier demande une analyse précise.",
    });
  }

  if (input.purpose === "investissement") {
    reasons.push({
      tone: "info",
      text: "Pour un investissement locatif, les loyers attendus peuvent améliorer votre capacité : ils ne sont pas pris en compte ici.",
    });
  }

  const verdict = verdictFromTones(reasons.map((r) => r.tone));

  const headline =
    verdict === "eligible"
      ? "Votre projet semble finançable"
      : verdict === "a-etudier"
        ? "Votre projet est à étudier"
        : "Votre projet est difficile en l’état";

  const summary =
    verdict === "eligible"
      ? "Selon ces hypothèses, votre dossier entre dans les critères habituels des banques."
      : verdict === "a-etudier"
        ? "Des points demandent une analyse : un courtier peut chercher la bonne banque et le bon montage."
        : "Le projet est à ajuster (montant, durée, apport). Un courtier peut vous aider à trouver des pistes.";

  return {
    kind: "pret",
    verdict,
    headline,
    summary,
    metrics: [
      {label: "Montant à emprunter", value: formatEuro(loan), hint: `dont frais de notaire estimés : ${formatEuro(notaryFees)}`},
      {
        label: "Mensualité estimée",
        value: formatEuro(payment),
        hint: `taux ${formatPercent(rate, 2)} + assurance, sur ${input.years} ans`,
      },
      {label: "Taux d’endettement", value: formatPercent(debtRatio)},
      {
        label: "Budget maximal estimé",
        value: formatEuro(maxBudget),
        hint: `à ${formatPercent(C.maxDebtRatio, 0)} d’endettement avec votre apport`,
      },
    ],
    reasons,
    prefill: {
      projectType: input.purpose === "investissement" ? "investissement-locatif" : "achat-residence-principale",
      budget: input.price,
      downPayment: input.downPayment,
      monthlyIncome: input.monthlyIncome,
      monthlyCharges: input.monthlyCharges,
      borrowersCount: input.borrowers,
      professionalStatus: toProfessionalStatus(input.status),
      message: `Simulation prêt immobilier (${input.condition}, ${input.years} ans) : emprunt estimé ${formatEuro(loan)}, mensualité ${formatEuro(payment)}, endettement ${formatPercent(debtRatio)}. Situation : ${PROFILE_STATUS_LABELS[input.status]}.`,
    },
  };
}
