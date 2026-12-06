// src/lib/simulateurs/assurance.ts
import {SIMULATEUR_CONFIG} from "@/lib/simulateurs/config";
import {formatDuration, formatEuro, formatPercent, verdictFromTones} from "@/lib/simulateurs/finance";
import type {Reason, SimulationResult} from "@/lib/simulateurs/types";

export type AssuranceInput = {
  age: number;
  smoker: boolean;
  /** Capital initial emprunté. */
  loanAmount: number;
  /** Durée restante du prêt, en mois. */
  remainingMonths: number;
  /** Cotisation mensuelle actuelle (0 = inconnue). */
  currentMonthly: number;
  health: "bonne" | "suivi" | "grave";
  monthlyIncome?: number;
};

const C = SIMULATEUR_CONFIG.assurance;

export function validateAssurance(input: AssuranceInput): string | null {
  if (!(input.age >= 18 && input.age <= 85)) return "Indiquez un âge valide (18 à 85 ans).";
  if (!(input.loanAmount > 0)) return "Indiquez le capital emprunté.";
  if (!(input.remainingMonths > 0)) return "Indiquez la durée restante de votre prêt.";
  if (input.currentMonthly < 0) return "Le montant ne peut pas être négatif.";
  return null;
}

function delegationRate(age: number, smoker: boolean): number {
  const band = C.delegationRateByAge.find((b) => age <= b.maxAge) ?? C.delegationRateByAge[C.delegationRateByAge.length - 1];
  return band.rate * (smoker ? C.smokerMultiplier : 1);
}

export function simulateAssurance(input: AssuranceInput): SimulationResult {
  const currentKnown = input.currentMonthly > 0;
  const currentMonthly = currentKnown ? input.currentMonthly : (input.loanAmount * C.bankGroupRate) / 12;

  // Estimation prudente : sur capital initial, avec un taux selon l’âge et le tabac.
  const rate = delegationRate(input.age, input.smoker);
  const altMonthly = (input.loanAmount * rate) / 12;

  const monthlySaving = currentMonthly - altMonthly;
  const totalSaving = monthlySaving * input.remainingMonths;
  const annualSaving = monthlySaving * 12;

  const endAge = input.age + input.remainingMonths / 12;
  const noQuestionnaire = input.loanAmount <= C.noQuestionnaireCapital && endAge < C.noQuestionnaireEndAge;

  const reasons: Reason[] = [
    {
      tone: "ok",
      text: "Depuis la loi Lemoine, vous pouvez changer d’assurance emprunteur à tout moment, sans frais, si les garanties sont équivalentes.",
    },
  ];

  if (noQuestionnaire) {
    reasons.push({
      tone: "ok",
      text: `Aucun questionnaire de santé ne devrait être demandé (capital ≤ ${formatEuro(C.noQuestionnaireCapital)} et prêt terminé avant ${C.noQuestionnaireEndAge} ans).`,
    });
  } else if (input.health === "bonne") {
    reasons.push({tone: "ok", text: "Un questionnaire de santé sera demandé, mais votre bon état de santé est un atout."});
  }

  if (input.health === "suivi") {
    reasons.push({tone: "warn", text: "Un suivi médical ou un traitement régulier peut entraîner une surprime : à étudier selon l’assureur."});
  } else if (input.health === "grave") {
    reasons.push({
      tone: "warn",
      text: "Avec un risque de santé aggravé, la convention AERAS permet d’étudier votre dossier : le résultat dépend de l’assureur.",
    });
  }

  if (endAge > C.maxEndAge) {
    reasons.push({
      tone: "warn",
      text: `Votre prêt se terminerait vers ${Math.round(endAge)} ans : la couverture est plus restreinte au-delà de ${C.maxEndAge} ans.`,
    });
  }

  if (input.remainingMonths < 24) {
    reasons.push({tone: "bad", text: "Il reste moins de 2 ans à rembourser : le gain serait trop faible pour justifier un changement."});
  } else if (annualSaving >= C.goodAnnualSaving) {
    reasons.push({
      tone: "ok",
      text: `Économie estimée de ${formatEuro(annualSaving)} par an, soit environ ${formatEuro(totalSaving)} sur la durée restante.`,
    });
  } else if (monthlySaving > 0) {
    reasons.push({tone: "warn", text: `Économie estimée modeste (${formatEuro(annualSaving)} par an) : à confirmer avec un devis précis.`});
  } else {
    reasons.push({
      tone: "bad",
      text: "Votre assurance actuelle semble déjà compétitive : le changement ne devrait pas faire économiser d’argent.",
    });
  }

  const verdict = verdictFromTones(reasons.map((r) => r.tone));
  const headline =
    verdict === "eligible"
      ? "Changer d’assurance semble avantageux"
      : verdict === "a-etudier"
        ? "Un changement est à étudier"
        : "Le changement semble peu avantageux";
  const summary =
    verdict === "eligible"
      ? "Selon ces hypothèses, vous pouvez réaliser une économie réelle sans formalité lourde."
      : verdict === "a-etudier"
        ? "Un devis précis permettra de confirmer l’économie et les garanties."
        : "Dans cette simulation, l’intérêt financier du changement est faible ou nul.";

  return {
    kind: "assurance",
    verdict,
    headline,
    summary,
    metrics: [
      {
        label: "Assurance actuelle",
        value: `${formatEuro(currentMonthly)} / mois`,
        hint: currentKnown ? "montant saisi" : `estimée à ${formatPercent(C.bankGroupRate, 2)} du capital par an`,
      },
      {label: "Assurance individuelle estimée", value: `${formatEuro(altMonthly)} / mois`, hint: `≈ ${formatPercent(rate, 2)} du capital par an`},
      {label: "Économie par an", value: monthlySaving > 0 ? formatEuro(annualSaving) : "—"},
      {
        label: "Économie sur la durée restante",
        value: monthlySaving > 0 ? formatEuro(totalSaving) : "—",
        hint: formatDuration(input.remainingMonths) + " restants",
      },
    ],
    reasons,
    prefill: {
      projectType: "assurance-emprunteur",
      budget: input.loanAmount,
      message: `Simulation assurance emprunteur : ${input.age} ans${input.smoker ? ", fumeur" : ""}, capital ${formatEuro(input.loanAmount)}, ${formatDuration(input.remainingMonths)} restants. Économie estimée : ${monthlySaving > 0 ? `${formatEuro(annualSaving)} par an` : "faible"}.`,
    },
  };
}
