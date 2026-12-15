// src/lib/partners.ts
// Programme partenaires : professions proposées dans le formulaire de
// /partenaires et liens de recommandation suivis par UTM.

export const PARTNER_PROFESSIONS = [
  {value: "agent-immobilier", label: "Agent immobilier"},
  {value: "notaire", label: "Notaire"},
  {value: "promoteur", label: "Promoteur / constructeur"},
  {value: "cgp", label: "Conseiller en gestion de patrimoine"},
  {value: "expert-comptable", label: "Expert-comptable"},
  {value: "autre", label: "Autre"},
] as const;

/** utm_medium des liens de recommandation (voir l’index devis_requests_partner_idx). */
export const PARTNER_MEDIUM = "partenaire";

/** « Agence Dupont & Fils » → « agence-dupont-fils » (code partenaire, ≤ 60 caractères). */
export function partnerCode(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** Lien de recommandation d’un partenaire : le formulaire /devis enregistre ses UTM. */
export function partnerLink(siteUrl: string, code: string): string {
  const params = new URLSearchParams({
    utm_source: code,
    utm_medium: PARTNER_MEDIUM,
    utm_campaign: "recommandation",
  });
  return `${siteUrl}/devis?${params.toString()}`;
}
