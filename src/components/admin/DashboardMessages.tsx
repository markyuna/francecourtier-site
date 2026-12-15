// src/components/admin/DashboardMessages.tsx
"use client";

import {useMemo, useOptimistic, useState, useTransition} from "react";
import Link from "next/link";
import {CalendarDays, Link2, Loader2, Mail, Phone, Search} from "lucide-react";

import {updateMessageStatus} from "@/app/admin/(protected)/messages/actions";
import {formatLeadSource, formatUtm} from "@/lib/lead-source";
import {
  CONTACT_KINDS,
  CONTACT_STATUSES,
  type ContactKind,
  type ContactMessage,
  type ContactStatus,
} from "@/types/contact";
import {SIMULATOR_LABELS, VERDICT_LABELS} from "@/lib/simulateurs/labels";

type DashboardMessagesProps = {
  messages: ContactMessage[];
  errorMessage: string | null;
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

function formatStatus(status: string) {
  switch (status) {
    case "handled":
      return "Traité";
    case "archived":
      return "Archivé";
    default:
      return "Nouveau";
  }
}

function getStatusStyles(status: string) {
  switch (status) {
    case "handled":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "archived":
      return "bg-neutral-200 text-neutral-700 border-neutral-300";
    default:
      return "bg-blue-100 text-blue-700 border-blue-200";
  }
}

const KIND_LABELS: Record<ContactKind, {label: string; plural: string; className: string}> = {
  contact: {label: "Contact", plural: "Messages de contact", className: "border-neutral-200 bg-neutral-50 text-neutral-600"},
  simulation: {label: "Simulateur", plural: "Demandes du simulateur", className: "border-amber-200 bg-amber-50 text-amber-700"},
  partenaire: {label: "Partenariat", plural: "Candidatures partenaires", className: "border-violet-200 bg-violet-50 text-violet-700"},
};

const boxClass =
  "mt-4 whitespace-pre-line break-words rounded-[24px] border border-neutral-200 bg-neutral-50 p-4 text-sm leading-7 text-neutral-700";

/** Corps du message : résultat de simulation ou fiche partenaire structurés, sinon le texte. */
function MessageBody({item}: {item: ContactMessage}) {
  if (item.kind === "simulation" && item.details && "simulator" in item.details) {
    const d = item.details;
    const callback = item.message.includes("Souhaite être rappelé");
    return (
      <div className={boxClass.replace("whitespace-pre-line ", "")}>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-700">
          {[
            SIMULATOR_LABELS[d.simulator] ?? "Simulateur",
            VERDICT_LABELS[d.verdict],
            callback ? "souhaite être rappelé" : "simulation envoyée par e-mail",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p className="mt-1 font-semibold text-neutral-950">{d.headline}</p>
        {d.summary ? <p className="mt-1">{d.summary}</p> : null}
        {d.metrics.length ? (
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            {d.metrics.map((m) => (
              <div key={m.label} className="rounded-2xl bg-white px-3 py-2">
                <dt className="text-xs text-neutral-500">{m.label}</dt>
                <dd className="font-semibold text-neutral-950">{m.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p className="mt-3 text-xs text-neutral-500">
          Chiffres calculés dans le navigateur du visiteur, à partir de ses saisies.
        </p>
      </div>
    );
  }

  if (item.kind === "partenaire" && item.details && "profession" in item.details) {
    const d = item.details;
    const text = item.message.split("\n\n").slice(1).join("\n\n");
    return (
      <div className={boxClass}>
        <p className="font-semibold text-neutral-950">
          {d.profession}
          {d.company ? ` · ${d.company}` : ""}
          {d.city ? ` · ${d.city}` : ""}
        </p>
        {text ? <p className="mt-2">{text}</p> : null}
        <Link
          href={`/admin/partenaires?nom=${encodeURIComponent(d.company || item.name)}`}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-white px-4 py-2 text-xs font-semibold text-violet-700 transition hover:border-violet-300"
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden />
          Créer son lien de recommandation
        </Link>
      </div>
    );
  }

  return <p className={boxClass}>{item.message}</p>;
}

export default function DashboardMessages({messages, errorMessage}: DashboardMessagesProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [kindFilter, setKindFilter] = useState<ContactKind | "all">("all");
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [statusError, setStatusError] = useState<{id: number; message: string} | null>(null);
  const [, startTransition] = useTransition();
  const [optimisticMessages, setOptimisticStatus] = useOptimistic(
    messages,
    (state, update: {id: number; status: ContactStatus}) =>
      state.map((item) => (item.id === update.id ? {...item, status: update.status} : item)),
  );

  function handleStatusChange(id: number, status: ContactStatus) {
    setStatusError(null);
    setPendingId(id);
    startTransition(async () => {
      setOptimisticStatus({id, status});
      const result = await updateMessageStatus(id, status);
      if (!result.ok) {
        setStatusError({id, message: result.error});
      }
      setPendingId(null);
    });
  }

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return optimisticMessages.filter((item) => {
      const matchesStatus = statusFilter === "all" ? true : item.status === statusFilter;
      const matchesKind = kindFilter === "all" ? true : item.kind === kindFilter;
      const haystack = [item.name, item.email, item.phone, item.message]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return (
        matchesStatus && matchesKind && (normalizedQuery ? haystack.includes(normalizedQuery) : true)
      );
    });
  }, [optimisticMessages, query, statusFilter, kindFilter]);

  const stats = useMemo(
    () => ({
      total: optimisticMessages.length,
      newCount: optimisticMessages.filter((item) => item.status === "new").length,
      handled: optimisticMessages.filter((item) => item.status === "handled").length,
    }),
    [optimisticMessages],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
      <div className="space-y-6">
        <section className="grid grid-cols-3 gap-3 sm:gap-4">
          {[
            {label: "Total", value: stats.total},
            {label: "Nouveaux", value: stats.newCount},
            {label: "Traités", value: stats.handled},
          ].map((tile) => (
            <div
              key={tile.label}
              className="rounded-[28px] border border-neutral-200 bg-white p-4 shadow-sm sm:p-6"
            >
              <p className="text-sm text-neutral-500">{tile.label}</p>
              <p className="mt-2 text-2xl font-semibold text-neutral-950 sm:text-3xl">
                {tile.value}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-[32px] border border-neutral-200 bg-white p-4 shadow-sm md:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher par nom, email, téléphone ou message..."
                className="w-full rounded-2xl border border-neutral-200 bg-white py-3 pl-11 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filtrer par statut"
              className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-400"
            >
              <option value="all">Tous les statuts</option>
              <option value="new">Nouveaux</option>
              <option value="handled">Traités</option>
              <option value="archived">Archivés</option>
            </select>

            <select
              value={kindFilter}
              onChange={(event) => setKindFilter(event.target.value as ContactKind | "all")}
              aria-label="Filtrer par type"
              className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-400"
            >
              <option value="all">Tous les types</option>
              {CONTACT_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {KIND_LABELS[kind].plural}
                </option>
              ))}
            </select>
          </div>
        </section>

        {errorMessage ? (
          <section className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-red-700 shadow-sm">
            {errorMessage}
          </section>
        ) : null}

        {filtered.length === 0 ? (
          <section className="rounded-[32px] border border-neutral-200 bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-medium text-neutral-900">Aucun message trouvé</p>
            <p className="mt-2 text-sm text-neutral-500">
              Les messages de la page Contact, les demandes du simulateur et les candidatures
              de partenaires apparaîtront ici.
            </p>
          </section>
        ) : (
          <section className="space-y-4">
            {filtered.map((item) => {
              const tel = item.phone?.replace(/[^\d+]/g, "") ?? "";
              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-[32px] border border-neutral-200 bg-white p-4 shadow-sm md:p-6"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-3 py-1 text-xs font-semibold",
                            getStatusStyles(item.status),
                          )}
                        >
                          {formatStatus(item.status)}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold",
                            KIND_LABELS[item.kind].className,
                          )}
                        >
                          {KIND_LABELS[item.kind].label}
                        </span>
                        <span className="text-xs uppercase tracking-[0.18em] text-neutral-400">
                          #{item.id}
                        </span>
                      </div>
                      <h2 className="break-words text-xl font-semibold text-neutral-950">
                        {item.name}
                      </h2>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[460px] lg:max-w-[520px]">
                      <a
                        href={`mailto:${item.email}`}
                        className="flex min-w-0 items-center gap-2 text-sm text-neutral-600 hover:text-orange-600"
                      >
                        <Mail className="h-4 w-4 shrink-0 text-neutral-400" />
                        <span className="truncate">{item.email}</span>
                      </a>
                      {item.phone ? (
                        <a
                          href={`tel:${tel}`}
                          className="flex min-w-0 items-center gap-2 text-sm text-neutral-600 hover:text-orange-600"
                        >
                          <Phone className="h-4 w-4 shrink-0 text-neutral-400" />
                          <span>{item.phone}</span>
                        </a>
                      ) : (
                        <div className="flex min-w-0 items-center gap-2 text-sm text-neutral-400">
                          <Phone className="h-4 w-4 shrink-0" />
                          <span>Non renseigné</span>
                        </div>
                      )}
                      <div className="flex min-w-0 items-center gap-2 text-sm text-neutral-600">
                        <CalendarDays className="h-4 w-4 shrink-0 text-neutral-400" />
                        <span>{formatDate(item.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  {item.lead_source || formatUtm(item) ? (
                    <p className="mt-3 text-sm text-neutral-500">
                      <span className="font-medium text-neutral-700">Provenance :</span>{" "}
                      {[
                        formatLeadSource(item.lead_source),
                        formatUtm(item) ? `UTM ${formatUtm(item)}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}

                  <MessageBody item={item} />

                  <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`mailto:${item.email}?subject=${encodeURIComponent("Votre demande - France Courtier")}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-700"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Répondre
                      </a>
                      {item.phone ? (
                        <a
                          href={`tel:${tel}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-800 transition hover:border-neutral-300"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Appeler
                        </a>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2">
                      {pendingId === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
                      ) : null}
                      <div
                        role="radiogroup"
                        aria-label="Statut du message"
                        className="flex flex-wrap gap-2"
                      >
                        {CONTACT_STATUSES.map((status) => {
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
                  </div>

                  {statusError?.id === item.id ? (
                    <p className="mt-3 text-sm text-red-600">{statusError.message}</p>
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
