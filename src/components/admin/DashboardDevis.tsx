// src/components/admin/DashboardDevis.tsx
"use client";

import {useMemo, useOptimistic, useState, useTransition} from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CircleDollarSign,
  FileText,
  FolderOpen,
  Loader2,
  Mail,
  Phone,
  Download,
  Search,
  User2,
} from "lucide-react";

import {updateDevisStatus} from "@/app/admin/(protected)/devis/actions";
import {
  DEVIS_STATUSES,
  type DevisRequest,
  type DevisRequestFile,
  type DevisStatus,
} from "@/types/devis";

type DashboardDevisProps = {
  devis: DevisRequest[];
  errorMessage: string | null;
};

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatCurrency(value: number | null) {
  if (value === null) return "—";

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatProjectType(value: string | null) {
  switch (value) {
    case "achat-residence-principale":
      return "Achat résidence principale";
    case "investissement-locatif":
      return "Investissement locatif";
    case "rachat-credit":
      return "Rachat de crédit";
    case "assurance-emprunteur":
      return "Assurance emprunteur";
    default:
      return "Non renseigné";
  }
}

function formatProfessionalStatus(value: string | null) {
  switch (value) {
    case "salarie":
      return "Salarié";
    case "independant":
      return "Indépendant";
    case "fonctionnaire":
      return "Fonctionnaire";
    case "retraite":
      return "Retraité";
    default:
      return "Non renseigné";
  }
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

function formatStatus(status: string) {
  switch (status) {
    case "in_review":
      return "En cours";
    case "completed":
      return "Traité";
    case "accepted":
      return "Accepté";
    case "cancelled":
      return "Annulé";
    case "archived":
      return "Archivé";
    default:
      return "Nouveau";
  }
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
    <div className="flex items-center gap-3">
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
}: DashboardDevisProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openId, setOpenId] = useState<number | null>(devis[0]?.id ?? null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [statusError, setStatusError] = useState<{id: number; message: string} | null>(
    null,
  );
  const [, startTransition] = useTransition();
  const [optimisticDevis, setOptimisticStatus] = useOptimistic(
    devis,
    (state, update: {id: number; status: DevisStatus}) =>
      state.map((item) =>
        item.id === update.id ? {...item, status: update.status} : item,
      ),
  );

  function handleStatusChange(id: number, status: DevisStatus) {
    setStatusError(null);
    setPendingId(id);
    startTransition(async () => {
      setOptimisticStatus({id, status});
      const result = await updateDevisStatus(id, status);
      if (!result.ok) {
        setStatusError({id, message: result.error});
      }
      setPendingId(null);
    });
  }

  const filteredDevis = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return optimisticDevis.filter((item) => {
      const matchesStatus =
        statusFilter === "all" ? true : item.status === statusFilter;

      const haystack = [
        item.full_name,
        item.email,
        item.phone,
        item.project_type,
        item.professional_status,
        item.message,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesQuery = normalizedQuery ? haystack.includes(normalizedQuery) : true;

      return matchesStatus && matchesQuery;
    });
  }, [optimisticDevis, query, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: optimisticDevis.length,
      newCount: optimisticDevis.filter((item) => item.status === "new").length,
      inReview: optimisticDevis.filter((item) => item.status === "in_review").length,
      files: optimisticDevis.reduce(
        (sum, item) => sum + item.devis_request_files.length,
        0,
      ),
    };
  }, [optimisticDevis]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
      <div className="space-y-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[28px] border border-neutral-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Total demandes</p>
            <p className="mt-2 text-3xl font-semibold text-neutral-950">{stats.total}</p>
          </div>

          <div className="rounded-[28px] border border-neutral-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Nouveaux</p>
            <p className="mt-2 text-3xl font-semibold text-neutral-950">
              {stats.newCount}
            </p>
          </div>

          <div className="rounded-[28px] border border-neutral-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">En cours</p>
            <p className="mt-2 text-3xl font-semibold text-neutral-950">
              {stats.inReview}
            </p>
          </div>

          <div className="rounded-[28px] border border-neutral-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Documents reçus</p>
            <p className="mt-2 text-3xl font-semibold text-neutral-950">{stats.files}</p>
          </div>
        </section>

        <section className="rounded-[32px] border border-neutral-200 bg-white p-4 shadow-sm md:p-6">
          <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
            <div className="relative">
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

              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-[32px] border border-neutral-200 bg-white shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full px-5 py-5 text-left md:px-6"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className={cn(
                              "inline-flex rounded-full border px-3 py-1 text-xs font-semibold",
                              getStatusStyles(item.status),
                            )}
                          >
                            {formatStatus(item.status)}
                          </span>

                          <span className="text-xs uppercase tracking-[0.18em] text-neutral-400">
                            #{item.id}
                          </span>
                        </div>

                        <div>
                          <h2 className="text-xl font-semibold text-neutral-950">
                            {item.full_name}
                          </h2>
                          <p className="mt-1 text-sm text-neutral-500">
                            {formatProjectType(item.project_type)}
                          </p>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[460px] lg:max-w-[520px]">
                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <Mail className="h-4 w-4 text-neutral-400" />
                          <span className="truncate">{item.email}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <Phone className="h-4 w-4 text-neutral-400" />
                          <span>{item.phone}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <CalendarDays className="h-4 w-4 text-neutral-400" />
                          <span>{formatDate(item.created_at)}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <FolderOpen className="h-4 w-4 text-neutral-400" />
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
                    <div className="border-t border-neutral-200 px-5 py-6 md:px-6">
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
                                  {formatStatus(status)}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {statusError?.id === item.id ? (
                          <p className="mt-3 text-sm text-red-600">{statusError.message}</p>
                        ) : null}
                      </div>

                      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                        <div className="space-y-6">
                          <div className="grid gap-4 md:grid-cols-2">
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

                          <div className="rounded-[24px] border border-neutral-200 bg-white p-5">
                            <p className="text-sm font-medium text-neutral-900">
                              Coordonnées
                            </p>
                            <div className="mt-3 space-y-2 text-sm text-neutral-600">
                              <p>
                                <span className="font-medium text-neutral-900">Nom :</span>{" "}
                                {item.full_name}
                              </p>
                              <p>
                                <span className="font-medium text-neutral-900">Email :</span>{" "}
                                {item.email}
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
                                {item.preferred_contact_time || "—"}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-[24px] border border-neutral-200 bg-white p-5">
                            <p className="text-sm font-medium text-neutral-900">
                              Message du client
                            </p>
                            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-neutral-600">
                              {item.message || "Aucun message complémentaire."}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-[24px] border border-neutral-200 bg-white p-5">
                          <div className="flex items-center justify-between gap-4">
                            <p className="text-sm font-medium text-neutral-900">
                              Documents transmis
                            </p>
                            <div className="flex items-center gap-4">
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
                                <div
                                  key={file.id}
                                  className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4 shrink-0 text-neutral-500" />
                                        <p className="truncate text-sm font-medium text-neutral-900">
                                          {file.file_name}
                                        </p>
                                      </div>

                                      <div className="mt-2 space-y-1 text-sm text-neutral-500">
                                        <p>Catégorie : {formatCategory(file.category)}</p>
                                        <p>
                                          Ajouté le : {formatDate(file.created_at)}
                                        </p>
                                      </div>
                                    </div>

                                    {file.signed_url ? (
                                      <div className="flex shrink-0 items-center gap-2">
                                        <a
                                          href={file.signed_url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex shrink-0 items-center rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-800 transition hover:border-neutral-300"
                                        >
                                          Ouvrir
                                        </a>
                                        <DownloadOneButton
                                          url={file.signed_url}
                                          name={file.file_name}
                                        />
                                      </div>
                                    ) : (
                                      <span className="text-xs text-neutral-400">
                                        Indisponible
                                      </span>
                                    )}
                                  </div>
                                </div>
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