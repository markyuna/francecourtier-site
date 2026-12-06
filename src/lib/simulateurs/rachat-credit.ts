// src/lib/simulateurs/rachat-credit.ts
import {SIMULATEUR_CONFIG} from "@/lib/simulateurs/config";
import {toProfessionalStatus} from "@/lib/simulateurs/devis-link";
import {
  formatDuration,
  formatEuro,
  formatPercent,
  monthlyPayment,
  verdictFromTones,
} from "@/lib/simulateurs/finance";
import {
  FRAGILE_STATUSES,
  type ProfileStatus,
  type Reason,
  type SimulationResult,
} from "@/lib/simulateurs/types";

export type CreditKind = "immobilier" | "consommation";

export type CreditLine = {
  id: string;
  kind: CreditKind;
  remainingCapital: number;
  monthlyPayment: number;
  /** Taux annuel en %, ex. 4.2 (0 = inconnu ; utile seulement pour un prêt immobilier). */
  ratePercent: number;
  remainingMonths: number;
};

export type RachatInput = {
  credits: CreditLine[];
  housing: "proprietaire" | "locataire";
  otherMonthlyCharges: number;
  monthlyIncome: number;
  borrowers: number;
  status: ProfileStatus;
  ficp: boolean;
  newMonths: number;
};

const C = SIMULATEUR_CONFIG.rachat;

export function hasMortgage(credits: CreditLine[]): boolean {
  return credits.some((c) => c.kind === "immobilier");
}

export function maxNewMonths(housing: RachatInput["housing"], credits: CreditLine[]): number {
  if (housing === "locataire") return C.maxMonthsConsumer;
  return hasMortgage(credits) ? C.maxMonthsOwnerWithMortgage : C.maxMonthsOwner;
}

/** Indemnité de remboursement anticipé estimée (règles légales usuelles). */
export function earlyRepaymentFee(credit: CreditLine): number {
  const capital = credit.remainingCapital;
  if (credit.kind === "immobilier") {
    // Plafond légal : 6 mois d’intérêts, sans dépasser 3 % du capital restant dû.
    if (!(credit.ratePercent > 0)) return capital * 0.03;
    const sixMonthsInterest = capital * (credit.ratePercent / 100) * 0.5;
    return Math.min(capital * 0.03, sixMonthsInterest);
  }
  return capital * (credit.remainingMonths > 12 ? 0.01 : 0.005);
}

export function validateRachat(input: RachatInput): string | null {
  if (input.credits.length === 0) return "Ajoutez au moins un crédit en cours.";
  for (const [i, c] of input.credits.entries()) {
    if (!(c.remainingCapital > 0) || !(c.monthlyPayment > 0) || !(c.remainingMonths > 0)) {
      return `Complétez le crédit n° ${i + 1} (capital restant, mensualité et durée restante).`;
    }
  }
  if (!(input.monthlyIncome > 0)) return "Indiquez vos revenus mensuels nets.";
  if (input.otherMonthlyCharges < 0) return "Les montants ne peuvent pas être négatifs.";
  return null;
}

export function simulateRachat(input: RachatInput): SimulationResult {
  const totalCapital = input.credits.reduce((s, c) => s + c.remainingCapital, 0);
  const currentPayment = input.credits.reduce((s, c) => s + c.monthlyPayment, 0);
  const currentRemainingCost = input.credits.reduce((s, c) => s + c.monthlyPayment * c.remainingMonths, 0);
  const fees = input.credits.reduce((s, c) => s + earlyRepaymentFee(c), 0);

  const secured = input.housing === "proprietaire";
  const rate = secured && hasMortgage(input.credits) ? C.rateMortgage : C.rateConsumer;
  const limit = maxNewMonths(input.housing, input.credits);
  const newMonths = Math.min(input.newMonths, limit);

  const newPrincipal = totalCapital + fees;
  const newPayment = monthlyPayment(newPrincipal, rate, newMonths);
  const newTotal = newPayment * newMonths;

  const monthlySaving = currentPayment - newPayment;
  const totalDelta = currentRemainingCost - newTotal; // > 0 : le rachat coûte moins cher au total

  const debtBefore = (currentPayment + input.otherMonthlyCharges) / input.monthlyIncome;
  const debtAfter = (newPayment + input.otherMonthlyCharges) / input.monthlyIncome;

  const reasons: Reason[] = [];

  if (input.ficp) {
    reasons.push({
      tone: "bad",
      text: "Une inscription au FICP bloque la plupart des établissements : des solutions spécifiques existent, mais le dossier est complexe.",
    });
  }

  if (debtAfter <= C.maxDebtRatio) {
    reasons.push({
      tone: "ok",
      text: `Endettement après regroupement : ${formatPercent(debtAfter)} (contre ${formatPercent(debtBefore)} aujourd’hui).`,
    });
  } else if (debtAfter <= C.hardDebtRatio) {
    reasons.push({
      tone: "warn",
      text: `Endettement après regroupement : ${formatPercent(debtAfter)}. Élevé, le dossier demande une étude.`,
    });
  } else {
    reasons.push({
      tone: "bad",
      text: `Endettement après regroupement : ${formatPercent(debtAfter)}. Trop élevé pour la plupart des banques.`,
    });
  }

  if (!secured) {
    reasons.push({
      tone: totalCapital > C.maxUnsecuredAmount ? "bad" : "warn",
      text:
        totalCapital > C.maxUnsecuredAmount
          ? `Sans bien immobilier en garantie, un regroupement de ${formatEuro(totalCapital)} est généralement refusé (plafond indicatif : ${formatEuro(C.maxUnsecuredAmount)}).`
          : "En tant que locataire, seul un regroupement de crédits à la consommation est possible, sur une durée limitée.",
    });
  } else {
    reasons.push({tone: "ok", text: "Être propriétaire permet une garantie hypothécaire et des durées plus longues, donc des mensualités plus basses."});
  }

  if (FRAGILE_STATUSES.includes(input.status)) {
    reasons.push({
      tone: "warn",
      text: "Votre statut professionnel demande une étude approfondie de la stabilité de vos revenus.",
    });
  }

  if (input.credits.length === 1) {
    reasons.push({tone: "warn", text: "Avec un seul crédit, il s’agit plutôt d’une renégociation que d’un regroupement."});
  }

  // Pertinence : le regroupement est-il réellement avantageux ?
  if (monthlySaving <= 0) {
    reasons.push({
      tone: "warn",
      text: "Dans cette simulation, la mensualité n’est pas réduite : le rachat ne serait pas avantageux sans allonger la durée.",
    });
  } else if (totalDelta < 0) {
    // Cas le plus courant (durée allongée) : on l’explique sans pénaliser le verdict.
    reasons.push({
      tone: "info",
      text: `Vous gagnez ${formatEuro(monthlySaving)} par mois, mais le coût total augmente d’environ ${formatEuro(-totalDelta)} car la durée est allongée.`,
    });
  } else {
    reasons.push({
      tone: "ok",
      text: `Vous gagnez ${formatEuro(monthlySaving)} par mois et le coût total diminue d’environ ${formatEuro(totalDelta)}.`,
    });
  }

  const verdict = verdictFromTones(reasons.map((r) => r.tone));
  const headline =
    verdict === "eligible"
      ? "Un rachat de crédit semble envisageable"
      : verdict === "a-etudier"
        ? "Un rachat de crédit est à étudier"
        : "Un rachat de crédit est difficile en l’état";
  const summary =
    verdict === "eligible"
      ? "Selon ces hypothèses, votre dossier est cohérent et l’opération apporte un gain."
      : verdict === "a-etudier"
        ? "Certains points sont à analyser pour savoir si l’opération vaut vraiment le coup."
        : "Des points bloquants apparaissent. Un courtier peut vérifier s’il existe une solution adaptée.";

  return {
    kind: "rachat",
    verdict,
    headline,
    summary,
    metrics: [
      {label: "Capital à regrouper", value: formatEuro(totalCapital), hint: `+ ${formatEuro(fees)} d’indemnités estimées`},
      {label: "Mensualités actuelles", value: formatEuro(currentPayment)},
      {
        label: "Nouvelle mensualité",
        value: formatEuro(newPayment),
        hint: `sur ${formatDuration(newMonths)} à ${formatPercent(rate, 2)}`,
      },
      {
        label: monthlySaving >= 0 ? "Économie mensuelle" : "Hausse mensuelle",
        value: formatEuro(Math.abs(monthlySaving)),
        hint: totalDelta >= 0 ? `coût total : −${formatEuro(totalDelta)}` : `coût total : +${formatEuro(-totalDelta)}`,
      },
    ],
    reasons,
    prefill: {
      projectType: "rachat-credit",
      budget: totalCapital,
      monthlyIncome: input.monthlyIncome,
      monthlyCharges: currentPayment + input.otherMonthlyCharges,
      borrowersCount: input.borrowers,
      professionalStatus: toProfessionalStatus(input.status),
      message: `Simulation rachat de crédit : ${input.credits.length} crédit(s), capital restant ${formatEuro(totalCapital)}, mensualités actuelles ${formatEuro(currentPayment)}, nouvelle mensualité estimée ${formatEuro(newPayment)} sur ${formatDuration(newMonths)}. ${secured ? "Propriétaire" : "Locataire"}.`,
    },
  };
}
