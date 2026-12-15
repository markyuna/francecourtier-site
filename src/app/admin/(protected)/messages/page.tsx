// src/app/admin/(protected)/messages/page.tsx
import {getSupabaseAdmin} from "@/lib/supabase";
import DashboardMessages from "@/components/admin/DashboardMessages";
import type {ContactMessage} from "@/types/contact";

export const dynamic = "force-dynamic";

async function getMessages(): Promise<{
  messages: ContactMessage[];
  errorMessage: string | null;
}> {
  try {
    const base = "id, created_at, name, email, phone, message, status";
    const select = (columns: string) =>
      getSupabaseAdmin()
        .from("contact_messages")
        .select(columns)
        .order("created_at", {ascending: false});

    const provenance = "lead_source, utm_source, utm_medium, utm_campaign";
    // Du plus complet au plus simple : une colonne inconnue (42703) signifie
    // qu’une migration (20261217000000, puis 20261216000000) n’est pas appliquée.
    let {data, error} = await select(`${base}, ${provenance}, kind, details`);
    if (error?.code === "42703") ({data, error} = await select(`${base}, ${provenance}`));
    if (error?.code === "42703") ({data, error} = await select(base));

    if (error) {
      // Table absente : la migration n’a pas encore été appliquée.
      const missing = error.code === "42P01" || error.code === "PGRST205";
      return {
        messages: [],
        errorMessage: missing
          ? "La table contact_messages n’existe pas encore : appliquez la migration supabase/migrations/20261215000000_contact_messages.sql dans l’éditeur SQL de Supabase."
          : error.message,
      };
    }

    const rows = (data ?? []) as unknown as Partial<ContactMessage>[];
    const messages = rows.map((row) => ({
      ...row,
      lead_source: row.lead_source ?? null,
      utm_source: row.utm_source ?? null,
      utm_medium: row.utm_medium ?? null,
      utm_campaign: row.utm_campaign ?? null,
      kind: row.kind ?? "contact",
      details: row.details ?? null,
    })) as ContactMessage[];

    return {messages, errorMessage: null};
  } catch (error) {
    return {
      messages: [],
      errorMessage:
        error instanceof Error ? error.message : "Impossible de charger les messages.",
    };
  }
}

export default async function AdminMessagesPage() {
  const {messages, errorMessage} = await getMessages();

  return <DashboardMessages messages={messages} errorMessage={errorMessage} />;
}
