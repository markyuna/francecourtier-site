// src/lib/leads.ts
// Enregistrement des prises de contact (table contact_messages) : formulaire de
// contact, demandes depuis le simulateur et candidatures de partenaires.
// Côté serveur uniquement (clé secrète Supabase).
import "server-only";

import {getSupabaseAdmin} from "@/lib/supabase";
import type {LeadSource, UtmParams} from "@/lib/lead-source";
import type {ContactKind, PartnerDetails, SimulationDetails} from "@/types/contact";

export type LeadInsert = {
  name: string;
  email: string;
  phone: string;
  message: string;
  lead_source?: LeadSource | null;
  kind?: ContactKind;
  details?: SimulationDetails | PartnerDetails | null;
  accept_privacy?: boolean;
} & Partial<UtmParams>;

/** Colonnes ajoutées par migration, retirées une à une si elle manque encore. */
const OPTIONAL_COLUMNS = [
  ["kind", "details", "accept_privacy"], // 20261217000000_lead_kinds
  ["lead_source", "utm_source", "utm_medium", "utm_campaign"], // 20261216000000_lead_source_follow_up
] as const;

/**
 * Enregistre la demande et renvoie son id, ou null en cas d’échec (journalisé).
 * Si une migration n’est pas encore appliquée (PostgREST PGRST204, colonne
 * inconnue), on réessaie sans ses colonnes plutôt que de perdre la demande.
 */
export async function storeLead(input: LeadInsert): Promise<number | null> {
  const row: Record<string, unknown> = {...input, phone: input.phone || null};

  try {
    for (let attempt = 0; ; attempt += 1) {
      const {data, error} = await getSupabaseAdmin()
        .from("contact_messages")
        .insert(row)
        .select("id")
        .single();

      if (!error && data) return data.id as number;

      if (error?.code === "PGRST204" && attempt < OPTIONAL_COLUMNS.length) {
        console.error(`contact_messages: colonnes ignorées (${OPTIONAL_COLUMNS[attempt].join(", ")})`);
        for (const column of OPTIONAL_COLUMNS[attempt]) delete row[column];
        continue;
      }

      console.error("contact_messages insert error:", error);
      return null;
    }
  } catch (error) {
    console.error("contact_messages insert error:", error);
    return null;
  }
}

/** Valeur texte d’un JSON reçu, nettoyée et tronquée ("" si absente). */
export function textField(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export const LEAD_LIMITS = {name: 200, email: 320, phone: 40, message: 5000} as const;
