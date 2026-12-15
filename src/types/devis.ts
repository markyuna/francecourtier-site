// src/types/devis.ts
export type DevisRequestFile = {
  id: number;
  created_at: string;
  devis_request_id: number;
  category: string;
  file_name: string;
  file_path: string;
  file_url: string;
  mime_type: string | null;
  file_size: number | null;
  signed_url?: string | null;
};

export type DevisNoteKind = "note" | "status" | "follow_up";

export type DevisNote = {
  id: number;
  created_at: string;
  devis_request_id: number;
  kind: DevisNoteKind;
  body: string;
};

export type DevisRequest = {
  id: number;
  created_at: string;
  project_type: string | null;
  budget: number | null;
  down_payment: number | null;
  property_found: boolean | null;
  professional_status: string | null;
  monthly_income: number | null;
  monthly_charges: number | null;
  borrowers_count: number | null;
  full_name: string;
  email: string;
  phone: string;
  preferred_contact_time: string | null;
  message: string | null;
  accept_privacy: boolean;
  status: string;
  /** Provenance (migration 20261216000000) : null / false tant qu’elle n’est pas appliquée. */
  lead_source: string | null;
  from_simulator: boolean;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  /** Date de prochaine relance (YYYY-MM-DD). */
  follow_up_on: string | null;
  devis_request_files: DevisRequestFile[];
  /** Journal de suivi, du plus récent au plus ancien. */
  devis_notes: DevisNote[];
};
export const DEVIS_STATUSES = [
  "new",
  "in_review",
  "completed",
  "accepted",
  "cancelled",
  "archived",
] as const;

export type DevisStatus = (typeof DEVIS_STATUSES)[number];
