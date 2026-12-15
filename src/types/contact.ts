// src/types/contact.ts
export type ContactMessage = {
  id: number;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: string;
};

/** Doit correspondre à contact_messages_status_check (supabase/migrations/). */
export const CONTACT_STATUSES = ["new", "handled", "archived"] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];
