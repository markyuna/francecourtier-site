// src/lib/partner-stats.ts
// Résultats des liens de recommandation, par code partenaire (utm_source).

export type PartnerStat = {
  code: string;
  devis: number;
  inProgress: number;
  accepted: number;
  lastAt: string;
};

const IN_PROGRESS = ["new", "in_review", "completed"];

export function summarizePartners(
  rows: {utm_source: string | null; status: string; created_at: string}[],
): PartnerStat[] {
  const byCode = new Map<string, PartnerStat>();
  for (const row of rows) {
    const code = row.utm_source?.trim();
    if (!code) continue;
    let stat = byCode.get(code);
    if (!stat) {
      stat = {code, devis: 0, inProgress: 0, accepted: 0, lastAt: row.created_at};
      byCode.set(code, stat);
    }
    stat.devis += 1;
    if (row.status === "accepted") stat.accepted += 1;
    else if (IN_PROGRESS.includes(row.status)) stat.inProgress += 1;
    if (row.created_at > stat.lastAt) stat.lastAt = row.created_at;
  }
  return [...byCode.values()].sort((a, b) => b.accepted - a.accepted || b.devis - a.devis);
}
