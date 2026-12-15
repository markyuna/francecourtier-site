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
};

/** Doit correspondre à contact_messages_status_check (supabase/migrations/). */
export const CONTACT_STATUSES = ["new", "handled", "archived"] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];
