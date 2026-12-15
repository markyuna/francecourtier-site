// src/app/admin/(protected)/analytics/page.tsx
import type {Metadata} from "next";
import {getSupabaseAdmin} from "@/lib/supabase";
import AnalyticsDashboard from "@/components/admin/analytics/AnalyticsDashboard";
import {RANGES, type AnalyticsReport, type RangeKey} from "@/components/admin/analytics/types";
import {summarizeLeadSources, type LeadSourceSummary} from "@/lib/lead-source";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Analyse du trafic · Admin",
  robots: {index: false, follow: false},
};

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const DURATIONS: Record<RangeKey, number> = {
  "24h": DAY,
  "7d": 7 * DAY,
  "30d": 30 * DAY,
  "90d": 90 * DAY,
  "12m": 365 * DAY,
};

function isRange(value: unknown): value is RangeKey {
  return RANGES.some((r) => r.key === value);
}

/**
 * Demandes et messages de la période, par provenance déclarée. Chiffres agrégés
 * issus des formulaires : aucun rapprochement avec les sessions de visite.
 * null si la migration 20261216000000 n’est pas appliquée.
 */
async function getLeadSources(from: Date, to: Date): Promise<LeadSourceSummary | null> {
  const [devis, messages] = await Promise.all([
    getSupabaseAdmin()
      .from("devis_requests")
      .select("lead_source, from_simulator, status")
      .gte("created_at", from.toISOString())
      .lt("created_at", to.toISOString()),
    getSupabaseAdmin()
      .from("contact_messages")
      .select("lead_source")
      .gte("created_at", from.toISOString())
      .lt("created_at", to.toISOString()),
  ]);

  if (devis.error) return null;
  return summarizeLeadSources(devis.data ?? [], messages.error ? [] : (messages.data ?? []));
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{[key: string]: string | string[] | undefined}>;
}) {
  const {range: rawRange} = await searchParams;
  const range: RangeKey = isRange(rawRange) ? rawRange : "30d";

  const to = new Date();
  const from = new Date(to.getTime() - DURATIONS[range]);

  const [{data, error}, leadSources] = await Promise.all([
    getSupabaseAdmin().rpc("analytics_report", {
      p_from: from.toISOString(),
      p_to: to.toISOString(),
      p_tz: "Europe/Paris",
    }),
    getLeadSources(from, to),
  ]);

  if (error) {
    const missing = error.code === "PGRST202" || error.code === "42883" || error.code === "42P01";
    return (
      <div className="px-4 py-10 md:px-8">
        <div className="mx-auto max-w-2xl rounded-[28px] border border-neutral-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-neutral-950">Analyse du trafic indisponible</h2>
          {missing ? (
            <p className="mt-3 text-neutral-600">
              Les tables d’analytics n’existent pas encore. Exécutez la migration{" "}
              <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-sm">supabase/migrations/20261205020000_analytics.sql</code>{" "}
              dans l’éditeur SQL de Supabase, puis rechargez cette page.
            </p>
          ) : (
            <p className="mt-3 text-neutral-600">Impossible de charger les statistiques : {error.message}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <AnalyticsDashboard
      report={data as AnalyticsReport}
      range={range}
      leadSources={leadSources}
    />
  );
}
