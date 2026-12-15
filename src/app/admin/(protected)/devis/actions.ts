// src/app/admin/(protected)/devis/actions.ts
"use server";

import {refresh} from "next/cache";
import {getSupabaseAdmin} from "@/lib/supabase";
import {formatDevisStatus} from "@/lib/devis-labels";
import {formatShortDate, isIsoDate} from "@/lib/follow-up";
import {DEVIS_STATUSES, type DevisNoteKind, type DevisStatus} from "@/types/devis";

export type DevisActionResult = {ok: true} | {ok: false; error: string};

const MAX_NOTE_LENGTH = 4000;

function validId(id: number) {
  return Number.isInteger(id) && id > 0;
}

/** Ajoute une ligne au journal de suivi ; un échec est journalisé, jamais bloquant. */
async function logNote(devisId: number, kind: DevisNoteKind, body: string) {
  const {error} = await getSupabaseAdmin()
    .from("devis_notes")
    .insert({devis_request_id: devisId, kind, body});
  if (error) console.error("devis_notes insert error:", error.message);
}

export async function updateDevisStatus(
  id: number,
  status: DevisStatus,
): Promise<DevisActionResult> {
  if (!validId(id)) {
    return {ok: false, error: "Demande invalide."};
  }

  if (!DEVIS_STATUSES.includes(status)) {
    return {ok: false, error: "Statut invalide."};
  }

  const {data: before} = await getSupabaseAdmin()
    .from("devis_requests")
    .select("status")
    .eq("id", id)
    .maybeSingle();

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

  if (before && before.status !== status) {
    await logNote(
      id,
      "status",
      `Statut : ${formatDevisStatus(before.status)} → ${formatDevisStatus(status)}`,
    );
  }

  refresh();
  return {ok: true};
}

/** Planifie (YYYY-MM-DD) ou retire (null) la prochaine relance. */
export async function setDevisFollowUp(
  id: number,
  date: string | null,
): Promise<DevisActionResult> {
  if (!validId(id)) {
    return {ok: false, error: "Demande invalide."};
  }

  if (date !== null && !isIsoDate(date)) {
    return {ok: false, error: "Date invalide."};
  }

  const {data, error} = await getSupabaseAdmin()
    .from("devis_requests")
    .update({follow_up_on: date})
    .eq("id", id)
    .select("id");

  if (error) {
    return {ok: false, error: "Impossible d’enregistrer la relance."};
  }

  if (!data || data.length === 0) {
    return {ok: false, error: "Demande introuvable."};
  }

  await logNote(
    id,
    "follow_up",
    date ? `Relance planifiée le ${formatShortDate(date)}` : "Relance retirée",
  );

  refresh();
  return {ok: true};
}

export async function addDevisNote(id: number, body: string): Promise<DevisActionResult> {
  if (!validId(id)) {
    return {ok: false, error: "Demande invalide."};
  }

  const text = typeof body === "string" ? body.trim() : "";
  if (!text) {
    return {ok: false, error: "La note est vide."};
  }
  if (text.length > MAX_NOTE_LENGTH) {
    return {ok: false, error: `La note dépasse ${MAX_NOTE_LENGTH} caractères.`};
  }

  const {error} = await getSupabaseAdmin()
    .from("devis_notes")
    .insert({devis_request_id: id, kind: "note", body: text});

  if (error) {
    return {ok: false, error: "Impossible d’enregistrer la note."};
  }

  refresh();
  return {ok: true};
}
