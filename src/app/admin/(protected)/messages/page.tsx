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
    const {data, error} = await getSupabaseAdmin()
      .from("contact_messages")
      .select("id, created_at, name, email, phone, message, status")
      .order("created_at", {ascending: false});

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

    return {messages: (data ?? []) as ContactMessage[], errorMessage: null};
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
