/** Text helpers for reading bank statement labels. */

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Fallback when no column tells the direction: guess "crédit" from the label. */
export function looksLikeCredit(label: string): boolean {
  const text = normalizeText(label);
  return /\b(vir(ement)?\.? ?(sepa ?)?(inst(antane)? ?)?(recu|de |en votre faveur)|remise|salaire|paie\b|avoir|rembt|remboursement|caf\b|pole emploi|france travail|cpam|pension|retraite|interets crediteurs|depot|versement)/.test(
    text,
  );
}
