// src/app/admin/(protected)/devis/actions.ts
"use server";

import {refresh} from "next/cache";
import {getSupabaseAdmin} from "@/lib/supabase";
import {DEVIS_STATUSES, type DevisStatus} from "@/types/devis";

export type UpdateDevisStatusResult = {ok: true} | {ok: false; error: string};

export async function updateDevisStatus(
  id: number,
  status: DevisStatus,
): Promise<UpdateDevisStatusResult> {
  if (!Number.isInteger(id) || id <= 0) {
    return {ok: false, error: "Demande invalide."};
  }

  if (!DEVIS_STATUSES.includes(status)) {
    return {ok: false, error: "Statut invalide."};
  }

  const {data, error} = await getSupabaseAdmin()
    .from("devis_requests")
    .update({status})
    .eq("id", id)
    .select("id");

  if (error) {
    return {ok: false, error: "Impossible de mettre à jour le statut."};
  }

  if (!data || data.length === 0) {
    return {ok: false, error: "Demande introuvable."};
  }

  refresh();
  return {ok: true};
}
