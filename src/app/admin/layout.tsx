// src/app/admin/layout.tsx
import type {ReactNode} from "react";
import type {Metadata} from "next";
import {Sparkles} from "lucide-react";
import {getSupabaseAdmin} from "@/lib/supabase";
import AnalyticsOptOut from "@/components/admin/AnalyticsOptOut";
import AdminTabs from "@/components/admin/AdminTabs";

export const metadata: Metadata = {
  title: "Admin",
  robots: {index: false, follow: false},
};

/** Number of rows still "new" in a table, for the tab badges (null if unavailable). */
async function countNew(table: "devis_requests" | "contact_messages"): Promise<number | null> {
  try {
    const {count, error} = await getSupabaseAdmin()
      .from(table)
      .select("id", {count: "exact", head: true})
      .eq("status", "new");
    return error ? null : (count ?? 0);
  } catch {
    return null;
  }
}

export default async function AdminLayout({children}: {children: ReactNode}) {
  const [newDevis, newMessages] = await Promise.all([
    countNew("devis_requests"),
    countNew("contact_messages"),
  ]);

  return (
    <div className="min-h-screen bg-[linear-gradient(to_bottom,#fffaf5,#fff7f1_40%,#ffffff)]">
      <AnalyticsOptOut />

      <header className="relative overflow-hidden bg-[#0b0b0b] text-white">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute left-1/3 top-[-220px] h-[440px] w-[440px] rounded-full bg-orange-500/20 blur-[120px]" />
          <div className="absolute right-[-120px] top-[-80px] h-[320px] w-[320px] rounded-full bg-orange-400/10 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pt-8 md:px-8 md:pt-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-sm text-white/70 backdrop-blur">
            <Sparkles className="h-4 w-4 text-orange-400" aria-hidden />
            Espace administrateur
          </div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Dashboard</h1>
          <p className="mb-8 mt-2 max-w-xl text-sm text-white/60 md:text-base">
            Gérez vos demandes, suivez vos clients et pilotez votre activité depuis une interface simple et élégante.
          </p>

          <AdminTabs newDevis={newDevis} newMessages={newMessages} />
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
