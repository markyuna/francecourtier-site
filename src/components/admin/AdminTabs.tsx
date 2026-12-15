// src/components/admin/AdminTabs.tsx
"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {BarChart3, FileText, MessageSquare, type LucideIcon} from "lucide-react";

type Tab = {href: string; label: string; description: string; icon: LucideIcon};

const TABS: Tab[] = [
  {
    href: "/admin/devis",
    label: "Demandes d'étude",
    description: "Consultez et gérez les demandes clients",
    icon: FileText,
  },
  {
    href: "/admin/messages",
    label: "Messages",
    description: "Messages reçus via la page Contact",
    icon: MessageSquare,
  },
  {
    href: "/admin/analytics",
    label: "Analyse du trafic",
    description: "Visiteurs, sources, conversions et performance",
    icon: BarChart3,
  },
];

/** Section tabs of the admin; the shell above them never reloads. */
export default function AdminTabs({
  newDevis,
  newMessages,
}: {
  newDevis: number | null;
  newMessages: number | null;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Sections de l’administration" className="-mb-px flex gap-2">
      {TABS.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        const Icon = tab.icon;
        const count =
          tab.href === "/admin/devis" ? newDevis : tab.href === "/admin/messages" ? newMessages : null;
        const badge = count ? count : null;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`group flex min-w-0 flex-1 items-center gap-3 rounded-t-3xl border border-b-0 px-4 py-3 transition sm:flex-none sm:px-5 sm:py-4 lg:min-w-[280px] ${
              active
                ? "border-white/10 bg-[#fffaf5] text-neutral-950"
                : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span
              className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:inline-flex ${
                active ? "bg-orange-500/10 text-orange-500" : "bg-orange-500/10 text-orange-400"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-semibold sm:text-base">
                {tab.label}
                {badge ? (
                  <span
                    className="rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-semibold leading-none text-white"
                    title={`${badge} nouveau${badge > 1 ? "x" : ""}`}
                  >
                    {badge}
                    <span className="sr-only"> nouveau{badge > 1 ? "x" : ""}</span>
                  </span>
                ) : null}
              </span>
              <span className={`hidden truncate text-xs md:block ${active ? "text-neutral-500" : "text-white/50"}`}>
                {tab.description}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
