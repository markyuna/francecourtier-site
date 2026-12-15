// src/components/admin/DashboardDevis.tsx
"use client";

import {useMemo, useOptimistic, useState, useTransition} from "react";
import {
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CircleDollarSign,
  FileSpreadsheet,
  FileText,
  Flame,
  FolderOpen,
  Gauge,
  Loader2,
  Mail,
  Phone,
  PhoneCall,
  Download,
  Search,
  User2,
} from "lucide-react";

import {setDevisFollowUp, updateDevisStatus} from "@/app/admin/(protected)/devis/actions";
import {
  formatContactTime,
  formatDevisStatus,
  formatCurrency,
  formatProfessionalStatus,
  formatProjectType,
} from "@/lib/devis-labels";
import {
  PRIORITY_LABELS,
  getDevisPriority,
  type DevisPriority,
  type PriorityLevel,
} from "@/lib/devis-priority";
import {formatPercent} from "@/lib/simulateurs/finance";
import {needsCall, parisToday} from "@/lib/follow-up";
import {formatLeadSource} from "@/lib/lead-source";
import {FollowUpChip, FollowUpPanel, LeadOrigin} from "@/components/admin/DevisFollowUp";
import {
  DEVIS_STATUSES,
  type DevisRequest,
  type DevisRequestFile,
  type DevisStatus,
} from "@/types/devis";

type DashboardDevisProps = {
  devis: DevisRequest[];
  errorMessage: string | null;
  /** false tant que la migration de suivi (relances, notes, provenance) n’est pas appliquée. */
  followUpAvailable?: boolean;
};

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatCategory(value: string) {
  switch (value) {
    case "identity":
      return "Identité";
    case "address":
      return "Domicile";
    case "income":
      return "Revenus";
    case "tax":
      return "Impôts";
    case "bank":
      return "Banque";
    case "savings":
      return "Épargne";
    case "loans":
      return "Crédits";
    case "project":
      return "Projet";
    default:
      return value;
  }
}

function getStatusStyles(status: string) {
  switch (status) {
    case "completed":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "in_review":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "accepted":
      return "bg-violet-100 text-violet-700 border-violet-200";
    case "cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    case "archived":
      return "bg-neutral-200 text-neutral-700 border-neutral-300";
    default:
      return "bg-blue-100 text-blue-700 border-blue-200";
  }
}

const PRIORITY_RANK: Record<PriorityLevel, number> = {haute: 0, moyenne: 1, basse: 2};

function getPriorityStyles(level: PriorityLevel) {
  switch (level) {
    case "haute":
      return "bg-orange-500 text-white border-orange-500";
    case "moyenne":
      return "bg-orange-50 text-orange-700 border-orange-200";
    default:
      return "bg-neutral-100 text-neutral-600 border-neutral-200";
  }
}

function PriorityBadge({priority}: {priority: DevisPriority}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold",
        getPriorityStyles(priority.level),
      )}
      title={`Score ${priority.score}/100 (indicatif)`}
    >
      {priority.level === "haute" ? <Flame className="h-3.5 w-3.5" aria-hidden /> : null}
      {PRIORITY_LABELS[priority.level]}
    </span>
  );
}

const SIGNAL_STYLES = {
  plus: {mark: "+", className: "text-emerald-600"},
  minus: {mark: "−", className: "text-red-600"},
  info: {mark: "•", className: "text-neutral-400"},
} as const;

function PriorityDetails({priority}: {priority: DevisPriority}) {
  return (
    <div className="rounded-[24px] border border-neutral-200 bg-white p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-neutral-900">
          <Gauge className="h-4 w-4" />
          <p className="text-sm font-medium">Priorité estimée</p>
        </div>
        <div className="flex items-center gap-3">
          {priority.debtRatio !== null ? (
            <span className="text-xs text-neutral-500">
              Endettement : {formatPercent(priority.debtRatio)}
            </span>
          ) : null}
          <PriorityBadge priority={priority} />
        </div>
      </div>

      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-100"
        role="meter"
        aria-label="Score de priorité"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={priority.score}
      >
        <div className="h-full rounded-full bg-orange-500" style={{width: `${priority.score}%`}} />
      </div>

      <ul className="mt-4 space-y-1.5 text-sm text-neutral-600">
        {priority.signals.map((signal) => (
          <li key={signal.text} className="flex gap-2">
            <span className={cn("w-3 shrink-0 font-semibold", SIGNAL_STYLES[signal.tone].className)}>
              {SIGNAL_STYLES[signal.tone].mark}
            </span>
            <span>{signal.text}</span>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-xs text-neutral-400">
        Calcul automatique à partir des informations déclarées (taux et seuils du
        simulateur) : indicatif, à confirmer avec le client.
      </p>
    </div>
  );
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function DownloadOneButton({url, name}: {url: string; name: string}) {
  const [loading, setLoading] = useState(false);

  async function handle() {
    setLoading(true);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("fetch failed");
      saveBlob(await res.blob(), name);
    } catch {
      window.open(url, "_blank", "noreferrer");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handle}
      disabled={loading}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-800 transition hover:border-neutral-300 disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Download className="h-3.5 w-3.5" />
      )}
      Télécharger
    </button>
  );
}

/** File name from Content-Disposition (RFC 5987 first). */
function fileNameFrom(response: Response, fallback: string) {
  const header = response.headers.get("Content-Disposition") ?? "";
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8) return decodeURIComponent(utf8[1]);
  const plain = /filename="([^"]+)"/i.exec(header);
  return plain ? plain[1] : fallback;
}

/** A bank statement the server can read: a PDF in the "Relevés bancaires" category. */
function isConvertibleStatement(file: DevisRequestFile) {
  return (
    file.category === "bank" &&
    (file.mime_type === "application/pdf" || /\.pdf$/i.test(file.file_name))
  );
}

/** Converts a bank statement to Excel on the server (local reading, nothing stored). */
function useExcelConversion(file: DevisRequestFile) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function convert() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/releves/fichier/${file.id}`, {cache: "no-store"});
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {message?: string} | null;
        throw new Error(body?.message ?? "La conversion a échoué.");
      }
      const fallback = `${file.file_name.replace(/\.[^.]+$/, "")}.xlsx`;
      saveBlob(await res.blob(), fileNameFrom(res, fallback));
    } catch (err) {
      setError(err instanceof Error ? err.message : "La conversion a échoué.");
    } finally {
      setLoading(false);
    }
  }

  return {loading, error, convert};
}

function FileRow({file}: {file: DevisRequestFile}) {
  const excel = useExcelConversion(file);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3 sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 shrink-0 text-neutral-500" />
            <p className="truncate text-sm font-medium text-neutral-900" title={file.file_name}>
              {file.file_name}
            </p>
          </div>

          <div className="mt-2 space-y-1 text-sm text-neutral-500">
            <p>Catégorie : {formatCategory(file.category)}</p>
            <p>Ajouté le : {formatDate(file.created_at)}</p>
          </div>
        </div>

        {file.signed_url ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {isConvertibleStatement(file) ? (
              <button
                type="button"
                onClick={excel.convert}
                disabled={excel.loading}
                title="Convertir ce relevé bancaire en fichier Excel"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {excel.loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                )}
                {excel.loading ? "Conversion…" : "Excel"}
              </button>
            ) : null}
            <a
              href={file.signed_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-800 transition hover:border-neutral-300"
            >
              Ouvrir
            </a>
            <DownloadOneButton url={file.signed_url} name={file.file_name} />
          </div>
        ) : (
          <span className="text-xs text-neutral-400">Indisponible</span>
        )}
      </div>

      {excel.error ? (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {excel.error}
        </p>
      ) : null}
    </div>
  );
}

function DownloadAllButton({
  files,
  zipName,
}: {
  files: DevisRequestFile[];
  zipName: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function handle() {
    setLoading(true);
    setError(false);
    try {
      const {default: JSZip} = await import("jszip");
      const zip = new JSZip();
      const used = new Set<string>();
      for (const file of files) {
        if (!file.signed_url) continue;
        const res = await fetch(file.signed_url);
        if (!res.ok) throw new Error("fetch failed");
        let name = file.file_name;
        if (used.has(name)) {
          const dot = name.lastIndexOf(".");
          const base = dot > 0 ? name.slice(0, dot) : name;
          const ext = dot > 0 ? name.slice(dot) : "";
          let i = 2;
          while (used.has(`${base} (${i})${ext}`)) i++;
          name = `${base} (${i})${ext}`;
        }
        used.add(name);
        zip.file(name, await res.blob());
      }
      saveBlob(await zip.generateAsync({type: "blob"}), `${zipName}.zip`);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {error ? (
        <span className="text-xs text-red-600">Échec du téléchargement</span>
      ) : null}
      <button
        type="button"
        onClick={handle}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-700 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        Tout télécharger
      </button>
    </div>
  );
}

export default function DashboardDevis({
  devis,
  errorMessage,
  followUpAvailable = true,
}: DashboardDevisProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"date" | "priority">("date");
  const [view, setView] = useState<"all" | "to-call">("all");
  const [followUpPendingId, setFollowUpPendingId] = useState<number | null>(null);
  const [openId, setOpenId] = useState<number | null>(devis[0]?.id ?? null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [statusError, setStatusError] = useState<{id: number; message: string} | null>(
    null,
  );
  const [, startTransition] = useTransition();
  const [optimisticDevis, setOptimisticDevis] = useOptimistic(
    devis,
    (state, update: {id: number} & Partial<Pick<DevisRequest, "status" | "follow_up_on">>) =>
      state.map((item) => (item.id === update.id ? {...item, ...update} : item)),
  );
  const today = parisToday();

  function handleStatusChange(id: number, status: DevisStatus) {
    setStatusError(null);
    setPendingId(id);
    startTransition(async () => {
      setOptimisticDevis({id, status});
      const result = await updateDevisStatus(id, status);
      if (!result.ok) {
        setStatusError({id, message: result.error});
      }
      setPendingId(null);
    });
  }

  function handleFollowUpChange(id: number, date: string | null) {
    setStatusError(null);
    setFollowUpPendingId(id);
    startTransition(async () => {
      setOptimisticDevis({id, follow_up_on: date});
      const result = await setDevisFollowUp(id, date);
      if (!result.ok) {
        setStatusError({id, message: result.error});
      }
      setFollowUpPendingId(null);
    });
  }

  const priorities = useMemo(
    () =>
      new Map(
        devis.map((item) => [
          item.id,
          getDevisPriority({...item, filesCount: item.devis_request_files.length}),
        ]),
      ),
    [devis],
  );

  const filteredDevis = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = optimisticDevis.filter((item) => {
      const matchesStatus =
        statusFilter === "all" ? true : item.status === statusFilter;
      const matchesView = view === "all" ? true : needsCall(item, today);

      const haystack = [
        item.full_name,
        item.email,
        item.phone,
        item.project_type,
        item.professional_status,
        item.message,
        formatLeadSource(item.lead_source),
        item.utm_source,
        item.utm_campaign,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesQuery = normalizedQuery ? haystack.includes(normalizedQuery) : true;

      return matchesStatus && matchesView && matchesQuery;
    });

    if (sortBy === "priority") {
      // Plus prioritaires d’abord ; à priorité égale, score puis date (déjà triée).
      return filtered
        .map((item, index) => ({item, index, p: priorities.get(item.id)!}))
        .sort(
          (a, b) =>
            PRIORITY_RANK[a.p.level] - PRIORITY_RANK[b.p.level] ||
            b.p.score - a.p.score ||
            a.index - b.index,
        )
        .map(({item}) => item);
    }

    return filtered;
  }, [optimisticDevis, query, statusFilter, view, today, sortBy, priorities]);

  const stats = useMemo(() => {
    return {
      total: optimisticDevis.length,
      newCount: optimisticDevis.filter((item) => item.status === "new").length,
      inReview: optimisticDevis.filter((item) => item.status === "in_review").length,
      hotNew: optimisticDevis.filter(
        (item) => item.status === "new" && priorities.get(item.id)?.level === "haute",
      ).length,
      toCall: optimisticDevis.filter((item) => needsCall(item, today)).length,
      overdue: optimisticDevis.filter(
        (item) => needsCall(item, today) && item.follow_up_on !== null && item.follow_up_on < today,
      ).length,
    };
  }, [optimisticDevis, priorities, today]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
      <div className="space-y-6">
        <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <div className="rounded-[28px] border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
            <p className="text-sm text-neutral-500">Total demandes</p>
            <p className="mt-2 text-2xl font-semibold text-neutral-950 sm:text-3xl">{stats.total}</p>
          </div>

          <div className="rounded-[28px] border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
            <p className="text-sm text-neutral-500">Nouveaux</p>
            <p className="mt-2 text-2xl font-semibold text-neutral-950 sm:text-3xl">
              {stats.newCount}
            </p>
            {stats.hotNew > 0 ? (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-orange-600">
                <Flame className="h-3.5 w-3.5" aria-hidden />
                dont {stats.hotNew} en priorité haute
              </p>
            ) : null}
          </div>

          <div className="rounded-[28px] border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
            <p className="text-sm text-neutral-500">En cours</p>
            <p className="mt-2 text-2xl font-semibold text-neutral-950 sm:text-3xl">
              {stats.inReview}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setView(view === "to-call" ? "all" : "to-call")}
            aria-pressed={view === "to-call"}
            className={cn(
              "rounded-[28px] border p-4 text-left shadow-sm transition sm:p-6",
              view === "to-call"
                ? "border-orange-300 bg-orange-50"
                : "border-neutral-200 bg-white hover:border-orange-200",
            )}
          >
            <p className="flex items-center gap-1.5 text-sm text-neutral-500">
              <PhoneCall className="h-4 w-4 text-orange-500" aria-hidden />À rappeler
            </p>
            <p className="mt-2 text-2xl font-semibold text-neutral-950 sm:text-3xl">{stats.toCall}</p>
            {stats.overdue > 0 ? (
              <p className="mt-1 text-xs font-medium text-red-600">
                dont {stats.overdue} relance{stats.overdue > 1 ? "s" : ""} en retard
              </p>
            ) : null}
          </button>
        </section>

        <section className="rounded-[32px] border border-neutral-200 bg-white p-4 shadow-sm md:p-6">
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Vue">
            {(
              [
                {key: "all", label: "Toutes les demandes"},
                {key: "to-call", label: `À rappeler (${stats.toCall})`},
              ] as const
            ).map((option) => (
              <button
                key={option.key}
                type="button"
                role="tab"
                aria-selected={view === option.key}
                onClick={() => setView(option.key)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-semibold transition",
                  view === option.key
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher par nom, email, téléphone ou projet..."
                className="w-full rounded-2xl border border-neutral-200 bg-white py-3 pl-11 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400"
              />
            </div>

            <select
              value={statusFilter}
              aria-label="Filtrer par statut"
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-400"
            >
              <option value="all">Tous les statuts</option>
              <option value="new">Nouveaux</option>
              <option value="in_review">En cours</option>
              <option value="completed">Traités</option>
              <option value="accepted">Acceptés</option>
              <option value="cancelled">Annulés</option>
              <option value="archived">Archivés</option>
            </select>

            <select
              value={sortBy}
              aria-label="Trier les demandes"
              onChange={(event) => setSortBy(event.target.value as "date" | "priority")}
              className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-400"
            >
              <option value="date">Plus récentes d’abord</option>
              <option value="priority">Priorité d’abord</option>
            </select>
          </div>
        </section>

        {errorMessage ? (
          <section className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-red-700 shadow-sm">
            {errorMessage}
          </section>
        ) : null}

        {filteredDevis.length === 0 ? (
          <section className="rounded-[32px] border border-neutral-200 bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-medium text-neutral-900">
              Aucune demande trouvée
            </p>
            <p className="mt-2 text-sm text-neutral-500">
              Essayez de modifier votre recherche ou le filtre sélectionné.
            </p>
          </section>
        ) : (
          <section className="space-y-4">
            {filteredDevis.map((item) => {
              const isOpen = openId === item.id;
              const priority = priorities.get(item.id)!;

              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-[32px] border border-neutral-200 bg-white shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full px-4 py-5 text-left md:px-6"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0 space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className={cn(
                              "inline-flex rounded-full border px-3 py-1 text-xs font-semibold",
                              getStatusStyles(item.status),
                            )}
                          >
                            {formatDevisStatus(item.status)}
                          </span>

                          <PriorityBadge priority={priority} />

                          {item.follow_up_on ? <FollowUpChip date={item.follow_up_on} /> : null}

                          <span className="text-xs uppercase tracking-[0.18em] text-neutral-400">
                            #{item.id}
                          </span>
                        </div>

                        <div>
                          <h2 className="break-words text-xl font-semibold text-neutral-950">
                            {item.full_name}
                          </h2>
                          <p className="mt-1 text-sm text-neutral-500">
                            {formatProjectType(item.project_type)}
                          </p>
                        </div>
                      </div>

                      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[460px] lg:max-w-[520px]">
                        <div className="flex min-w-0 items-center gap-2 text-sm text-neutral-600">
                          <Mail className="h-4 w-4 shrink-0 text-neutral-400" />
                          <span className="truncate">{item.email}</span>
                        </div>

                        <div className="flex min-w-0 items-center gap-2 text-sm text-neutral-600">
                          <Phone className="h-4 w-4 shrink-0 text-neutral-400" />
                          <span>{item.phone}</span>
                        </div>

                        <div className="flex min-w-0 items-center gap-2 text-sm text-neutral-600">
                          <CalendarDays className="h-4 w-4 shrink-0 text-neutral-400" />
                          <span>{formatDate(item.created_at)}</span>
                        </div>

                        <div className="flex min-w-0 items-center gap-2 text-sm text-neutral-600">
                          <FolderOpen className="h-4 w-4 shrink-0 text-neutral-400" />
                          <span>
                            {item.devis_request_files.length} document
                            {item.devis_request_files.length > 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 self-start lg:self-center">
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5 text-neutral-500" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-neutral-500" />
                        )}
                      </div>
                    </div>
                  </button>

                  {isOpen ? (
                    <div className="border-t border-neutral-200 px-4 py-6 md:px-6">
                      <div className="mb-6 rounded-[24px] border border-neutral-200 bg-neutral-50 p-4">
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-neutral-900">
                              Statut de la demande
                            </p>
                            {pendingId === item.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
                            ) : null}
                          </div>

                          <div
                            role="radiogroup"
                            aria-label="Statut de la demande"
                            className="flex flex-wrap gap-2"
                          >
                            {DEVIS_STATUSES.map((status) => {
                              const isActive = item.status === status;

                              return (
                                <button
                                  key={status}
                                  type="button"
                                  role="radio"
                                  aria-checked={isActive}
                                  disabled={isActive || pendingId === item.id}
                                  onClick={() => handleStatusChange(item.id, status)}
                                  className={cn(
                                    "rounded-full border px-4 py-2 text-xs font-semibold transition",
                                    isActive
                                      ? getStatusStyles(status)
                                      : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900",
                                    pendingId === item.id && !isActive && "opacity-50",
                                  )}
                                >
                                  {formatDevisStatus(status)}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {statusError?.id === item.id ? (
                          <p className="mt-3 text-sm text-red-600">{statusError.message}</p>
                        ) : null}
                      </div>

                      <div className="mb-6">
                        <FollowUpPanel
                          item={item}
                          available={followUpAvailable}
                          pending={followUpPendingId === item.id}
                          onSetFollowUp={(date) => handleFollowUpChange(item.id, date)}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                        <div className="min-w-0 space-y-6">
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="rounded-[24px] border border-neutral-200 bg-neutral-50 p-4">
                              <div className="flex items-center gap-2 text-neutral-900">
                                <CircleDollarSign className="h-4 w-4" />
                                <p className="text-sm font-medium">Projet</p>
                              </div>
                              <div className="mt-3 space-y-2 text-sm text-neutral-600">
                                <p>Type : {formatProjectType(item.project_type)}</p>
                                <p>Budget : {formatCurrency(item.budget)}</p>
                                <p>Apport : {formatCurrency(item.down_payment)}</p>
                                <p>
                                  Bien trouvé :{" "}
                                  {item.property_found === null
                                    ? "—"
                                    : item.property_found
                                      ? "Oui"
                                      : "Non"}
                                </p>
                              </div>
                            </div>

                            <div className="rounded-[24px] border border-neutral-200 bg-neutral-50 p-4">
                              <div className="flex items-center gap-2 text-neutral-900">
                                <User2 className="h-4 w-4" />
                                <p className="text-sm font-medium">Profil</p>
                              </div>
                              <div className="mt-3 space-y-2 text-sm text-neutral-600">
                                <p>
                                  Statut : {formatProfessionalStatus(item.professional_status)}
                                </p>
                                <p>Revenus : {formatCurrency(item.monthly_income)}</p>
                                <p>Charges : {formatCurrency(item.monthly_charges)}</p>
                                <p>Emprunteurs : {item.borrowers_count ?? "—"}</p>
                              </div>
                            </div>
                          </div>

                          <PriorityDetails priority={priority} />

                          <div className="min-w-0 rounded-[24px] border border-neutral-200 bg-white p-4 md:p-5">
                            <p className="text-sm font-medium text-neutral-900">
                              Coordonnées
                            </p>
                            <div className="mt-3 space-y-2 break-words text-sm text-neutral-600">
                              <p>
                                <span className="font-medium text-neutral-900">Nom :</span>{" "}
                                {item.full_name}
                              </p>
                              <p>
                                <span className="font-medium text-neutral-900">Email :</span>{" "}
                                <span className="break-all">{item.email}</span>
                              </p>
                              <p>
                                <span className="font-medium text-neutral-900">
                                  Téléphone :
                                </span>{" "}
                                {item.phone}
                              </p>
                              <p>
                                <span className="font-medium text-neutral-900">
                                  Contact préféré :
                                </span>{" "}
                                {formatContactTime(item.preferred_contact_time)}
                              </p>
                              {followUpAvailable ? (
                                <p>
                                  <span className="font-medium text-neutral-900">
                                    Provenance :
                                  </span>{" "}
                                  <LeadOrigin item={item} />
                                </p>
                              ) : null}
                            </div>
                          </div>

                          <div className="min-w-0 rounded-[24px] border border-neutral-200 bg-white p-4 md:p-5">
                            <p className="text-sm font-medium text-neutral-900">
                              Message du client
                            </p>
                            <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-neutral-600">
                              {item.message || "Aucun message complémentaire."}
                            </p>
                          </div>
                        </div>

                        <div className="min-w-0 rounded-[24px] border border-neutral-200 bg-white p-4 md:p-5">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm font-medium text-neutral-900">
                              Documents transmis
                            </p>
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-xs uppercase tracking-[0.18em] text-neutral-400">
                                {item.devis_request_files.length} fichier
                                {item.devis_request_files.length > 1 ? "s" : ""}
                              </span>
                              {item.devis_request_files.some((f) => f.signed_url) ? (
                                <DownloadAllButton
                                  files={item.devis_request_files}
                                  zipName={`documents-${item.full_name
                                    .trim()
                                    .replace(/[^\p{L}\p{N}]+/gu, "-")}-${item.id}`}
                                />
                              ) : null}
                            </div>
                          </div>

                          {item.devis_request_files.length === 0 ? (
                            <p className="mt-4 text-sm text-neutral-500">
                              Aucun document joint.
                            </p>
                          ) : (
                            <div className="mt-4 space-y-3">
                              {item.devis_request_files.map((file) => (
                                <FileRow key={file.id} file={file} />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}