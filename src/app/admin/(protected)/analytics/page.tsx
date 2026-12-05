// src/app/admin/(protected)/analytics/page.tsx
import type {Metadata} from "next";
import {getSupabaseAdmin} from "@/lib/supabase";
import AnalyticsDashboard from "@/components/admin/analytics/AnalyticsDashboard";
import {RANGES, type AnalyticsReport, type RangeKey} from "@/components/admin/analytics/types";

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

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{[key: string]: string | string[] | undefined}>;
}) {
  const {range: rawRange} = await searchParams;
  const range: RangeKey = isRange(rawRange) ? rawRange : "30d";

  const to = new Date();
  const from = new Date(to.getTime() - DURATIONS[range]);

  const {data, error} = await getSupabaseAdmin().rpc("analytics_report", {
    p_from: from.toISOString(),
    p_to: to.toISOString(),
    p_tz: "Europe/Paris",
  });

  if (error) {
    const missing = error.code === "PGRST202" || error.code === "42883" || error.code === "42P01";
    return (
      <main className="min-h-screen bg-neutral-50 px-6 py-16">
        <div className="mx-auto max-w-2xl rounded-[28px] border border-neutral-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-neutral-950">Analyse du trafic indisponible</h1>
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
      </main>
    );
  }

  return <AnalyticsDashboard report={data as AnalyticsReport} range={range} />;
}
