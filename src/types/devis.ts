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
  devis_request_files: DevisRequestFile[];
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
