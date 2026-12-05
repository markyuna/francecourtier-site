// src/app/admin/(protected)/analytics/actions.ts
"use server";

import {getSupabaseAdmin} from "@/lib/supabase";
import type {Realtime} from "@/components/admin/analytics/types";

/** Visitors active in the last 5 minutes, polled by the dashboard. */
export async function getRealtime(): Promise<Realtime | null> {
  const {data, error} = await getSupabaseAdmin().rpc("analytics_realtime");
  if (error) {
    console.error("[analytics] realtime failed:", error.message);
    return null;
  }
  return data as Realtime;
}
