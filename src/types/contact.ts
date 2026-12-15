// src/types/contact.ts
export type ContactMessage = {
  id: number;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: string;
  /** Provenance (migration 20261216000000) : null tant qu’elle n’est pas appliquée. */
  lead_source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  /** Sorte de demande (migration 20261217000000) : « contact » tant qu’elle n’est pas appliquée. */
  kind: ContactKind;
  details: SimulationDetails | PartnerDetails | null;
};

/** Doit correspondre à contact_messages_kind_check (supabase/migrations/). */
export const CONTACT_KINDS = ["contact", "simulation", "partenaire"] as const;

export type ContactKind = (typeof CONTACT_KINDS)[number];

/** Résultat de simulation joint à une demande « simulation » (texte saisi côté client, validé). */
export type SimulationDetails = {
  simulator: "pret" | "rachat" | "assurance";
  verdict: "eligible" | "a-etudier" | "difficile";
  headline: string;
  summary: string;
  metrics: {label: string; value: string}[];
  /** Lien /devis pré-rempli, reconstruit côté serveur. */
  devisPath: string;
};

export type PartnerDetails = {
  company: string;
  profession: string;
  city: string;
};

/** Doit correspondre à contact_messages_status_check (supabase/migrations/). */
export const CONTACT_STATUSES = ["new", "handled", "archived"] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];
