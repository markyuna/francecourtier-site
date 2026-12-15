// src/components/admin/DevisFollowUp.tsx
"use client";

import {useOptimistic, useState, useTransition, type FormEvent} from "react";
import {BellRing, CalendarClock, Loader2, MessageSquareText, RefreshCw, Send} from "lucide-react";

import {addDevisNote} from "@/app/admin/(protected)/devis/actions";
import {
  addDays,
  followUpState,
  formatFollowUp,
  parisToday,
  type FollowUpState,
} from "@/lib/follow-up";
import {formatLeadSource, formatUtm} from "@/lib/lead-source";
import type {DevisNote, DevisRequest} from "@/types/devis";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const CHIP_STYLES: Record<FollowUpState, string> = {
  overdue: "bg-red-100 text-red-700 border-red-200",
  today: "bg-orange-100 text-orange-700 border-orange-200",
  soon: "bg-amber-50 text-amber-700 border-amber-200",
  later: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

/** Pastille « Relance aujourd’hui / en retard / le 18 déc. » de l’en-tête de carte. */
export function FollowUpChip({date}: {date: string}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold",
        CHIP_STYLES[followUpState(date)],
      )}
    >
      <BellRing className="h-3.5 w-3.5" aria-hidden />
      {formatFollowUp(date)}
    </span>
  );
}

/** Provenance déclarée + simulateur + UTM, sur une ligne. */
export function LeadOrigin({item}: {item: DevisRequest}) {
  const utm = formatUtm(item);
  const parts = [
    formatLeadSource(item.lead_source),
    item.from_simulator ? "via le simulateur" : null,
    utm ? `UTM ${utm}` : null,
  ].filter(Boolean);
  return <>{parts.join(" · ")}</>;
}

const NOTE_DATE = new Intl.DateTimeFormat("fr-FR", {dateStyle: "medium", timeStyle: "short"});

const NOTE_ICONS = {
  note: MessageSquareText,
  status: RefreshCw,
  follow_up: CalendarClock,
} as const;

const QUICK_DATES = [
  {label: "Demain", days: 1},
  {label: "Dans 3 jours", days: 3},
  {label: "Dans 1 semaine", days: 7},
] as const;

type FollowUpPanelProps = {
  item: DevisRequest;
  /** false tant que la migration de suivi n’est pas appliquée. */
  available: boolean;
  pending: boolean;
  onSetFollowUp: (date: string | null) => void;
};

export function FollowUpPanel({item, available, pending, onSetFollowUp}: FollowUpPanelProps) {
  const [draft, setDraft] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [saving, startTransition] = useTransition();
  const [notes, addOptimisticNote] = useOptimistic(
    item.devis_notes,
    (state: DevisNote[], note: DevisNote) => [note, ...state],
  );

  if (!available) {
    return (
      <div className="rounded-[24px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Le suivi (relances, notes, provenance) s’activera une fois la migration{" "}
        <code className="rounded bg-white/70 px-1">20261216000000_lead_source_follow_up.sql</code>{" "}
        appliquée dans Supabase.
      </div>
    );
  }

  const today = parisToday();

  function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setNoteError(null);
    startTransition(async () => {
      addOptimisticNote({
        id: -Date.now(),
        created_at: new Date().toISOString(),
        devis_request_id: item.id,
        kind: "note",
        body,
      });
      const result = await addDevisNote(item.id, body);
      if (result.ok) {
        setDraft("");
      } else {
        setNoteError(result.error);
      }
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="rounded-[24px] border border-neutral-200 bg-white p-4 md:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-neutral-900">
            <CalendarClock className="h-4 w-4" />
            <p className="text-sm font-medium">Prochaine relance</p>
          </div>
          {pending ? <Loader2 className="h-4 w-4 animate-spin text-neutral-400" /> : null}
        </div>

        <p className="mt-3 text-sm text-neutral-600">
          {item.follow_up_on ? <FollowUpChip date={item.follow_up_on} /> : "Aucune relance planifiée."}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_DATES.map((quick) => {
            const date = addDays(today, quick.days);
            return (
              <button
                key={quick.days}
                type="button"
                disabled={pending || item.follow_up_on === date}
                onClick={() => onSetFollowUp(date)}
                className="rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:text-neutral-950 disabled:opacity-50"
              >
                {quick.label}
              </button>
            );
          })}
          {item.follow_up_on ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => onSetFollowUp(null)}
              className="rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-500 transition hover:border-red-200 hover:text-red-600 disabled:opacity-50"
            >
              Retirer
            </button>
          ) : null}
        </div>

        <label className="mt-4 block text-xs font-medium text-neutral-500" htmlFor={`follow-up-${item.id}`}>
          Ou choisir une date
        </label>
        <input
          id={`follow-up-${item.id}`}
          type="date"
          min={today}
          value={item.follow_up_on ?? ""}
          disabled={pending}
          onChange={(event) => onSetFollowUp(event.target.value || null)}
          className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-neutral-400 disabled:opacity-60"
        />
      </div>

      <div className="rounded-[24px] border border-neutral-200 bg-white p-4 md:p-5">
        <div className="flex items-center gap-2 text-neutral-900">
          <MessageSquareText className="h-4 w-4" />
          <p className="text-sm font-medium">Journal de suivi</p>
        </div>

        <form onSubmit={handleAddNote} className="mt-3">
          <label className="sr-only" htmlFor={`note-${item.id}`}>
            Nouvelle note
          </label>
          <textarea
            id={`note-${item.id}`}
            rows={2}
            maxLength={4000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Appel, message laissé, rendez-vous, pièces manquantes…"
            className="w-full resize-y rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            {noteError ? (
              <p role="alert" className="text-xs text-red-600">
                {noteError}
              </p>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={saving || !draft.trim()}
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-700 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Ajouter
            </button>
          </div>
        </form>

        {notes.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">Aucune action enregistrée pour l’instant.</p>
        ) : (
          <ol className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
            {notes.map((note) => {
              const Icon = NOTE_ICONS[note.kind] ?? MessageSquareText;
              return (
                <li key={note.id} className={cn("flex gap-3", note.id < 0 && "opacity-60")}>
                  <span
                    className={cn(
                      "mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                      note.kind === "note" ? "bg-orange-50 text-orange-600" : "bg-neutral-100 text-neutral-500",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "whitespace-pre-line break-words text-sm",
                        note.kind === "note" ? "text-neutral-900" : "text-neutral-500",
                      )}
                    >
                      {note.body}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      {NOTE_DATE.format(new Date(note.created_at))}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
