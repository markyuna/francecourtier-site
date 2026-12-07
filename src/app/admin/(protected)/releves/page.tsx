import {getSupabaseAdmin} from "@/lib/supabase";
import RelevesDashboard, {type ReleveClient} from "@/components/admin/releves/RelevesDashboard";

export const dynamic = "force-dynamic";

type Row = {
  id: number;
  created_at: string;
  full_name: string;
  email: string;
  project_type: string | null;
  status: string;
  devis_request_files: {
    id: number;
    created_at: string;
    file_name: string;
    mime_type: string | null;
    file_size: number | null;
  }[];
};

/** Demandes having at least one file in the "Relevés bancaires" category. */
async function getClients(): Promise<{clients: ReleveClient[]; errorMessage: string | null}> {
  try {
    const {data, error} = await getSupabaseAdmin()
      .from("devis_requests")
      .select(
        "id, created_at, full_name, email, project_type, status, devis_request_files!inner (id, created_at, file_name, mime_type, file_size)",
      )
      .eq("devis_request_files.category", "bank")
      .order("created_at", {ascending: false});
    if (error) throw error;

    const clients = ((data ?? []) as Row[]).map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      fullName: row.full_name,
      email: row.email,
      projectType: row.project_type,
      status: row.status,
      files: row.devis_request_files
        .map((file) => ({
          id: file.id,
          createdAt: file.created_at,
          name: file.file_name,
          size: file.file_size,
          isPdf: file.mime_type === "application/pdf" || /\.pdf$/i.test(file.file_name),
        }))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id),
    }));
    return {clients, errorMessage: null};
  } catch (error) {
    return {
      clients: [],
      errorMessage: error instanceof Error ? error.message : "Impossible de charger les relevés bancaires.",
    };
  }
}

export default async function AdminRelevesPage() {
  const {clients, errorMessage} = await getClients();
  return <RelevesDashboard clients={clients} errorMessage={errorMessage} />;
}
