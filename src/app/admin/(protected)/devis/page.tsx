// src/app/admin/(protected)/devis/page.tsx
import {getSupabaseAdmin} from "@/lib/supabase";
import DashboardDevis from "@/components/admin/DashboardDevis";
import type {DevisRequest, DevisRequestFile} from "@/types/devis";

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
  devis_request_files: RawDevisFileRow[] | null;
};

async function getSignedFileUrl(path: string) {
  const {data, error} = await getSupabaseAdmin().storage
    .from("devis-documents")
    .createSignedUrl(path, 60 * 30);

  if (error) {
    return null;
  }

  return data.signedUrl;
}

async function getDevis(): Promise<{
  devis: DevisRequest[];
  errorMessage: string | null;
}> {
  try {
    const {data, error} = await getSupabaseAdmin()
      .from("devis_requests")
      .select(
        `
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
        `,
      )
      .order("created_at", {ascending: false});

    if (error) {
      throw error;
    }

    const rows = (data ?? []) as RawDevisRow[];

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
          devis_request_files: files,
        };
      }),
    );

    return {
      devis,
      errorMessage: null,
    };
  } catch (error) {
    return {
      devis: [],
      errorMessage:
        error instanceof Error
          ? error.message
          : "Impossible de charger les demandes de devis.",
    };
  }
}

export default async function AdminDevisPage() {
  const {devis, errorMessage} = await getDevis();

  return <DashboardDevis devis={devis} errorMessage={errorMessage} />;
}