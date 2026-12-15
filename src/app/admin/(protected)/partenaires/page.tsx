// src/app/admin/(protected)/partenaires/page.tsx
import {getSupabaseAdmin} from "@/lib/supabase";
import DashboardPartners, {type PartnerApplication} from "@/components/admin/DashboardPartners";
import {PARTNER_MEDIUM} from "@/lib/partners";
import {summarizePartners} from "@/lib/partner-stats";
import type {PartnerDetails} from "@/types/contact";

export const dynamic = "force-dynamic";

async function getData() {
  const [devis, applications] = await Promise.all([
    getSupabaseAdmin()
      .from("devis_requests")
      .select("utm_source, status, created_at")
      .eq("utm_medium", PARTNER_MEDIUM),
    getSupabaseAdmin()
      .from("contact_messages")
      .select("id, created_at, name, email, phone, status, details")
      .eq("kind", "partenaire")
      .order("created_at", {ascending: false})
      .limit(50),
  ]);

  return {
    stats: devis.error ? null : summarizePartners(devis.data ?? []),
    statsError: devis.error?.message ?? null,
    // Sans la migration 20261217000000 (colonne kind), pas de candidatures à lister.
    applications: applications.error
      ? []
      : (applications.data ?? []).map((row) => ({
          ...row,
          details: (row.details ?? null) as PartnerDetails | null,
        })) as PartnerApplication[],
  };
}

export default async function AdminPartnersPage({
  searchParams,
}: {
  searchParams: Promise<{[key: string]: string | string[] | undefined}>;
}) {
  const {nom} = await searchParams;
  const initialName = (Array.isArray(nom) ? nom[0] : nom)?.slice(0, 120) ?? "";
  let data: Awaited<ReturnType<typeof getData>>;
  try {
    data = await getData();
  } catch (error) {
    data = {
      stats: null,
      statsError: error instanceof Error ? error.message : "Impossible de charger les données.",
      applications: [],
    };
  }

  return <DashboardPartners {...data} initialName={initialName} />;
}
