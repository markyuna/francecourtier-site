/**
 * Informations légales affichées sur /mentions-legales et /politique-de-confidentialite.
 *
 * Les champs à `null` sont affichés « À compléter » sur la page. Ils doivent être
 * renseignés avec les informations officielles (Kbis, registre ORIAS) avant la mise
 * en production : ne jamais y mettre de valeur supposée.
 */
export const LEGAL = {
  brand: "France Courtier",
  // Raison sociale exacte et forme juridique (ex. « XXX SAS »)
  companyName: null as string | null,
  legalForm: null as string | null,
  shareCapital: null as string | null,
  siret: null as string | null,
  rcs: null as string | null, // ex. « RCS Lille Métropole 123 456 789 »
  vatNumber: null as string | null,
  address: null as string | null,
  publicationDirector: null as string | null,
  // Courtier en opérations de banque et en services de paiement (COBSP)
  // et/ou courtier en assurance (COA)
  orias: null as string | null,
  oriasCategories: null as string | null,
  professionalLiability: null as string | null, // assureur RCP + n° de contrat
  mediator: null as string | null, // médiateur de la consommation
  phone: "06 28 90 61 30",
  phoneHref: "tel:+33628906130",
  email: "contact@francecourtier.fr",
  lastUpdate: "15 décembre 2026",
} as const;

export type LegalValue = string | null;
