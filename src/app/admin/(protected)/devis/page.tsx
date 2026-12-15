// src/app/admin/(protected)/devis/page.tsx
import {getSupabaseAdmin} from "@/lib/supabase";
import DashboardDevis from "@/components/admin/DashboardDevis";
import type {DevisNote, DevisRequest, DevisRequestFile} from "@/types/devis";

export const dynamic = "force-dynamic";

type RawDevisFileRow = {
  id: number;
  created_at: string;
  devis_request_id: number;
  category: string;
  file_name: string;
  file_path: string;
  file_url: string;
  mime_type: string | null;
  file_size: number | null;
};

type RawDevisRow = {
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
  lead_source?: string | null;
  from_simulator?: boolean | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  follow_up_on?: string | null;
  devis_request_files: RawDevisFileRow[] | null;
  devis_notes?: DevisNote[] | null;
};

const BASE_COLUMNS = `
  id,
  created_at,
  project_type,
  budget,
  down_payment,
  property_found,
  professional_status,
  monthly_income,
  monthly_charges,
  borrowers_count,
  full_name,
  email,
  phone,
  preferred_contact_time,
  message,
  accept_privacy,
  status,
  devis_request_files (
    id,
    created_at,
    devis_request_id,
    category,
    file_name,
    file_path,
    file_url,
    mime_type,
    file_size
  )
`;

/** Colonnes de suivi et de provenance (migration 20261216000000). */
const FOLLOW_UP_COLUMNS = `
  lead_source,
  from_simulator,
  utm_source,
  utm_medium,
  utm_campaign,
  follow_up_on,
  devis_notes (
    id,
    created_at,
    devis_request_id,
    kind,
    body
  )
`;

async function getSignedFileUrl(path: string) {
  const {data, error} = await getSupabaseAdmin().storage
    .from("devis-documents")
    .createSignedUrl(path, 60 * 30);

  if (error) {
    return null;
  }

  return data.signedUrl;
}

/** Demandes avec leur suivi ; sans lui si la migration 20261216000000 manque. */
async function fetchRows(): Promise<{rows: RawDevisRow[]; followUpAvailable: boolean}> {
  const full = await getSupabaseAdmin()
    .from("devis_requests")
    .select(`${BASE_COLUMNS}, ${FOLLOW_UP_COLUMNS}`)
    .order("created_at", {ascending: false})
    .order("created_at", {referencedTable: "devis_notes", ascending: false});

  if (!full.error) {
    return {rows: (full.data ?? []) as RawDevisRow[], followUpAvailable: true};
  }

  const base = await getSupabaseAdmin()
    .from("devis_requests")
    .select(BASE_COLUMNS)
    .order("created_at", {ascending: false});

  if (base.error) {
    throw base.error;
  }

  return {rows: (base.data ?? []) as RawDevisRow[], followUpAvailable: false};
}

async function getDevis(): Promise<{
  devis: DevisRequest[];
  errorMessage: string | null;
  followUpAvailable: boolean;
}> {
  try {
    const {rows, followUpAvailable} = await fetchRows();

    const devis: DevisRequest[] = await Promise.all(
      rows.map(async (item) => {
        const files: DevisRequestFile[] = await Promise.all(
          (item.devis_request_files ?? []).map(async (file) => ({
            ...file,
            signed_url: file.file_path ? await getSignedFileUrl(file.file_path) : null,
          })),
        );

        return {
          ...item,
          lead_source: item.lead_source ?? null,
          from_simulator: item.from_simulator ?? false,
          utm_source: item.utm_source ?? null,
          utm_medium: item.utm_medium ?? null,
          utm_campaign: item.utm_campaign ?? null,
          follow_up_on: item.follow_up_on ?? null,
          devis_request_files: files,
          devis_notes: item.devis_notes ?? [],
        };
      }),
    );

    return {
      devis,
      errorMessage: null,
      followUpAvailable,
    };
  } catch (error) {
    return {
      devis: [],
      followUpAvailable: true,
      errorMessage:
        error instanceof Error
          ? error.message
          : "Impossible de charger les demandes de devis.",
    };
  }
}

export default async function AdminDevisPage() {
  const {devis, errorMessage, followUpAvailable} = await getDevis();

  return (
    <DashboardDevis
      devis={devis}
      errorMessage={errorMessage}
      followUpAvailable={followUpAvailable}
    />
  );
}