// src/app/admin/(protected)/messages/actions.ts
"use server";

import {refresh} from "next/cache";
import {getSupabaseAdmin} from "@/lib/supabase";
import {CONTACT_STATUSES, type ContactStatus} from "@/types/contact";

export type UpdateMessageStatusResult = {ok: true} | {ok: false; error: string};

export async function updateMessageStatus(
  id: number,
  status: ContactStatus,
): Promise<UpdateMessageStatusResult> {
  if (!Number.isInteger(id) || id <= 0) {
    return {ok: false, error: "Message invalide."};
  }

  if (!CONTACT_STATUSES.includes(status)) {
    return {ok: false, error: "Statut invalide."};
  }

  const {data, error} = await getSupabaseAdmin()
    .from("contact_messages")
    .update({status})
    .eq("id", id)
    .select("id");

  if (error) {
    return {ok: false, error: "Impossible de mettre à jour le statut."};
  }

  if (!data || data.length === 0) {
    return {ok: false, error: "Message introuvable."};
  }

  refresh();
  return {ok: true};
}
