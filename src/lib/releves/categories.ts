/**
 * Keyword categorisation of bank operations. Indicative only: the courtier can
 * change any category in the workbook (drop-down list) and every total follows.
 */

export const STATEMENT_CATEGORIES = [
  "Revenus",
  "Virements reçus",
  "Crédits / prêts",
  "Loyer / logement",
  "Assurances",
  "Impôts / taxes",
  "Énergie / télécoms",
  "Alimentation",
  "Achats / shopping",
  "Transport",
  "Abonnements / loisirs",
  "Épargne",
  "Retraits espèces",
  "Carte bancaire",
  "Prélèvements",
  "Virements émis",
  "Frais bancaires",
  "Incidents bancaires",
  "Jeux d'argent",
  "Autres",
] as const;

export type StatementCategory = (typeof STATEMENT_CATEGORIES)[number];

/** Categories a lender looks at first: highlighted in the workbook. */
export const RISK_CATEGORIES: StatementCategory[] = ["Incidents bancaires", "Jeux d'argent"];

type Rule = {category: StatementCategory; pattern: RegExp; side?: "debit" | "credit"};

// Tested in order, on the label lower-cased and without accents.
const RULES: Rule[] = [
  {
    category: "Incidents bancaires",
    pattern:
      /\b(rejet|rejete|impaye|commission d.?intervention|frais (de |sur )?(rejet|incident|irregularite)|lettre d.?information|agios|interets debiteurs|forcage|opposition|saisie|avis a tiers detenteur|\bata\b|frais de lettre)/,
  },
  {
    category: "Jeux d'argent",
    pattern:
      /\b(fdj|francaise des jeux|pmu|betclic|winamax|unibet|parions ?sport|zebet|pokerstars|bwin|netbet|vbet|genybet|partouche|casino barriere|joa casino|betway|stake)\b/,
  },
  {
    category: "Épargne",
    pattern: /\b(livret|epargne|assurance.?vie|plum\b|\bpel\b|\bcel\b|\bpea\b|ldds|lep\b)/,
  },
  {
    category: "Revenus",
    side: "credit",
    pattern:
      // "salaire" without \b: CA prints "7015949-1Salaire De 2026-08".
      /salaire|\b(paie|traitement|remuneration|pension|retraite|caf\b|allocation|pole emploi|france travail|indemnit|cpam|carsat|agirc|arrco|prime|honoraires|loyer)/,
  },
  {category: "Virements reçus", side: "credit", pattern: /\b(vir|virement|vrt)/},
  {
    category: "Crédits / prêts",
    pattern:
      /\b(ech(eance)?\.? ?pret|remb(oursement|t)?\.? pret|pret immo|credit conso|cofidis|cetelem|personal finance|sofinco|franfinance|younited|oney|floa|carrefour banque|financo|cofinoga|cetelem|credit renouvelable|diac|psa banque|rci banque|\bloa\b|\blld\b)/,
  },
  {
    category: "Impôts / taxes",
    pattern: /\b(dgfip|impot|tresor public|taxe|finances publiques|urssaf|amende|\bdgi\b)/,
  },
  {
    category: "Assurances",
    pattern:
      /\b(assurance|assur|assu\b|mutuelle|maif|macif|matmut|maaf|\bgmf\b|\baxa\b|allianz|groupama|\bmma\b|harmonie|mgen|alan\b|swiss ?life|generali|\bapril\b|prevoyance)/,
  },
  {
    category: "Loyer / logement",
    pattern: /\b(loyer|foncia|nexity|citya|syndic|\bbail\b|habitat\b|opac|\bhlm\b|logement|immobiliere)/,
  },
  {
    category: "Énergie / télécoms",
    pattern:
      /\b(edf|engie|totalenergies|\beau\b|veolia|suez|orange|\bsfr\b|bouygues|free ?mobile|free telecom|\bsosh\b|electricite|\bgaz\b|ekwateur|ohm energie)/,
  },
  {
    category: "Alimentation",
    pattern:
      /\b(carrefour|leclerc|auchan|intermarche|lidl|aldi|monoprix|franprix|casino|super ?u|hyper ?u|picard|grand frais|biocoop|netto|\bcora\b|naturalia|boulangerie|uber\W*eats|deliveroo|restau|subway|mc ?donald|burger king|\bkfc\b|starbucks|domino)/,
  },
  {
    category: "Achats / shopping",
    pattern:
      /\b(amazon|shein|vinted|ikea|leroy merlin|castorama|brico|primark|zara|bershka|\bh ?& ?m\b|\baction\b|fnac|darty|decathlon|cdiscount|\bb ?& ?m\b|kiabi|temu|aliexpress|boulanger|but\b|conforama|zalando)/,
  },
  {
    category: "Transport",
    pattern:
      /\b(sncf|ratp|navigo|esso|shell|\bbp\b|station|uber|bolt|autoroute|peage|vinci autoroutes|sanef|aprr|carburant|parking)/,
  },
  {
    category: "Abonnements / loisirs",
    pattern: /\b(netflix|spotify|amazon prime|disney|deezer|canal ?\+?|apple\.com|google|youtube|playstation|xbox)/,
  },
  {category: "Retraits espèces", pattern: /\b(retrait|\bdab\b|distributeur|\bgab\b)/},
  {
    category: "Frais bancaires",
    pattern: /\b(frais|cotisation|commission|tenue de compte|abonnement (offre|carte|bancaire))/,
  },
  {category: "Virements émis", side: "debit", pattern: /\b(vir|virement|vrt)/},
  {category: "Prélèvements", pattern: /\b(prlv|prelevement|prelev)/},
  // "DU 120926 MARCHAND": card payment line on BNP-style statements.
  {category: "Carte bancaire", pattern: /\b(cb|carte|paiement par carte|achat|fact\.? ?\d)|^du \d{6}\b/},
];

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function categorize(label: string, side: "debit" | "credit"): StatementCategory {
  const text = normalizeText(label);
  for (const rule of RULES) {
    if (rule.side && rule.side !== side) continue;
    if (rule.pattern.test(text)) return rule.category;
  }
  return "Autres";
}

/** Fallback when no column tells the direction: guess "crédit" from the label. */
export function looksLikeCredit(label: string): boolean {
  const text = normalizeText(label);
  return /\b(vir(ement)?\.? ?(sepa ?)?(inst(antane)? ?)?(recu|de |en votre faveur)|remise|salaire|paie\b|avoir|rembt|remboursement|caf\b|pole emploi|france travail|cpam|pension|retraite|interets crediteurs|depot|versement)/.test(
    text,
  );
}
