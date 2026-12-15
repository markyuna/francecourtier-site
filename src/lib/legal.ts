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
  companyName: "France Courtier" as string | null,
  legalForm: "SASU (société par actions simplifiée unipersonnelle)" as string | null,
  shareCapital: "200 €" as string | null,
  siren: "953 943 610" as string | null,
  siret: "953 943 610 00014" as string | null,
  rcs: "RCS Lille Métropole 953 943 610" as string | null,
  vatNumber: "Non assujettie à la TVA" as string | null,
  address: "2 square Pierre Billon, app. 35, bât. 5, 59120 Loos, France" as string | null,
  // Présidente (SASU), nom tel qu’inscrit au Registre national des entreprises
  manager: "Samya MARSAOUI" as string | null,
  publicationDirector: "Samya MARSAOUI, présidente de France Courtier" as string | null,
  // Courtier en opérations de banque et en services de paiement (COBSP)
  // et/ou courtier en assurance (COA)
  orias: "23005319" as string | null,
  oriasCategories: null as string | null,
  professionalLiability: null as string | null, // assureur RCP + n° de contrat
  mediator: null as string | null, // médiateur de la consommation
  phone: "06 28 90 61 30",
  phoneHref: "tel:+33628906130",
  email: "contact@francecourtier.fr",
  lastUpdate: "15 décembre 2026",
} as const;

export type LegalValue = string | null;
