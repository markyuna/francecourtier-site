// src/lib/simulateurs/config.ts
// Hypothèses des simulateurs. Toutes les valeurs sont INDICATIVES : à ajuster
// ici (et nulle part ailleurs) quand les taux du marché évoluent.

export const SIMULATEUR_CONFIG = {
  /** Date de dernière revue des hypothèses (affichée sous les résultats). */
  updatedAt: "décembre 2026",

  pret: {
    /** Taux nominaux annuels hors assurance, par durée (en années). */
    ratesByYears: [
      {maxYears: 15, rate: 0.031},
      {maxYears: 20, rate: 0.033},
      {maxYears: 25, rate: 0.035},
      {maxYears: 27, rate: 0.036},
    ],
    /** Assurance emprunteur estimée, en % annuel du capital emprunté. */
    insuranceRate: 0.0030,
    /** Taux d’endettement maximal de référence (HCSF). */
    maxDebtRatio: 0.35,
    /** Au-delà, le dossier est très difficile à faire accepter. */
    hardDebtRatio: 0.4,
    maxYearsExisting: 25,
    maxYearsNew: 27,
    notaryFeesExisting: 0.075,
    notaryFeesNew: 0.025,
    /** Reste à vivre mensuel minimal indicatif, par emprunteur. */
    minLivingPerBorrower: 700,
    hardLivingPerBorrower: 400,
  },

  rachat: {
    /** Taux indicatifs du nouveau prêt de regroupement. */
    rateConsumer: 0.059,
    rateMortgage: 0.044,
    maxDebtRatio: 0.4,
    hardDebtRatio: 0.5,
    /** Durées maximales indicatives (en mois). */
    maxMonthsConsumer: 120,
    maxMonthsOwner: 180,
    maxMonthsOwnerWithMortgage: 300,
    /** Plafond indicatif d’un regroupement sans garantie hypothécaire. */
    maxUnsecuredAmount: 75000,
  },

  assurance: {
    /** Taux annuel estimé de l’assurance bancaire (groupe), sur capital initial. */
    bankGroupRate: 0.0034,
    /** Taux annuel estimé d’une assurance individuelle, par tranche d’âge. */
    delegationRateByAge: [
      {maxAge: 29, rate: 0.0010},
      {maxAge: 39, rate: 0.0014},
      {maxAge: 49, rate: 0.0022},
      {maxAge: 59, rate: 0.0040},
      {maxAge: 120, rate: 0.0070},
    ],
    smokerMultiplier: 1.5,
    /** Loi Lemoine : pas de questionnaire de santé sous ce capital par assuré… */
    noQuestionnaireCapital: 200000,
    /** …si le prêt se termine avant cet âge. */
    noQuestionnaireEndAge: 60,
    /** Âge de fin de prêt au-delà duquel la couverture devient difficile. */
    maxEndAge: 75,
    /** Économie annuelle à partir de laquelle un changement est « clairement » avantageux. */
    goodAnnualSaving: 100,
  },
} as const;
