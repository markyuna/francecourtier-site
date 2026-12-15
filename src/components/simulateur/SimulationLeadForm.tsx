// src/components/simulateur/SimulationLeadForm.tsx
"use client";

import {createContext, useContext, useState, type FormEvent} from "react";
import Link from "next/link";
import {AnimatePresence, motion} from "framer-motion";
import {CheckCircle2, Loader2, Mail, PhoneCall} from "lucide-react";

import {track} from "@/lib/analytics/client";
import type {SimulationResult} from "@/lib/simulateurs/types";
import {inputClass} from "@/components/simulateur/fields";
import {cn} from "@/lib/utils";

/**
 * true quand le site peut écrire aux visiteurs (expéditeur vérifié) : on propose
 * alors « Recevoir ma simulation par e-mail », sinon seulement « Être rappelé ».
 */
export const SimulationEmailContext = createContext(false);

type Mode = "email" | "callback";

export default function SimulationLeadForm({result}: {result: SimulationResult}) {
  const emailEnabled = useContext(SimulationEmailContext);
  const [open, setOpen] = useState<Mode | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [accept, setAccept] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sentMode, setSentMode] = useState<Mode | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!open) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/simulation-lead", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          mode: open,
          name,
          email,
          phone,
          acceptPrivacy: accept,
          simulation: {
            kind: result.kind,
            verdict: result.verdict,
            headline: result.headline,
            summary: result.summary,
            metrics: result.metrics.map(({label, value}) => ({label, value})),
            prefill: result.prefill,
          },
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {error?: string; mode?: Mode};
      if (!response.ok) throw new Error(data.error || "Impossible d’envoyer votre demande.");
      track("simulateur_lead", {type: result.kind, verdict: result.verdict, mode: data.mode ?? open});
      setSentMode(data.mode ?? open);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d’envoyer votre demande.");
    } finally {
      setSending(false);
    }
  }

  if (sentMode) {
    return (
      <p className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        {sentMode === "email"
          ? "C’est envoyé : vous allez recevoir votre simulation par e-mail. Un courtier pourra aussi vous recontacter."
          : "C’est noté : un courtier vous rappelle rapidement au sujet de cette simulation."}
      </p>
    );
  }

  const options: {mode: Mode; label: string; icon: typeof Mail}[] = [
    ...(emailEnabled ? [{mode: "email" as const, label: "Recevoir ma simulation par e-mail", icon: Mail}] : []),
    {mode: "callback", label: "Être rappelé par un courtier", icon: PhoneCall},
  ];

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {options.map(({mode, label, icon: Icon}) => (
          <button
            key={mode}
            type="button"
            aria-expanded={open === mode}
            onClick={() => setOpen(open === mode ? null : mode)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition",
              open === mode
                ? "border-amber-400 bg-amber-50 text-neutral-950"
                : "border-black/10 bg-white text-neutral-700 hover:border-amber-300 hover:text-neutral-950",
            )}
          >
            <Icon className="h-4 w-4 text-amber-600" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.form
            key="lead-form"
            onSubmit={handleSubmit}
            initial={{opacity: 0, height: 0}}
            animate={{opacity: 1, height: "auto"}}
            exit={{opacity: 0, height: 0}}
            className="overflow-hidden"
          >
            <div className="mt-4 grid gap-3 rounded-2xl border border-black/5 bg-neutral-50/80 p-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-neutral-800 sm:col-span-2">
                Nom et prénom
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  className={cn(inputClass, "mt-1.5")}
                />
              </label>
              <label className="block text-sm font-medium text-neutral-800">
                E-mail
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className={cn(inputClass, "mt-1.5")}
                />
              </label>
              <label className="block text-sm font-medium text-neutral-800">
                Téléphone{" "}
                <span className="font-normal text-neutral-500">
                  {open === "callback" ? "" : "(facultatif)"}
                </span>
                <input
                  type="tel"
                  required={open === "callback"}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  className={cn(inputClass, "mt-1.5")}
                />
              </label>
              <label className="flex items-start gap-3 text-xs leading-5 text-neutral-600 sm:col-span-2">
                <input
                  type="checkbox"
                  required
                  checked={accept}
                  onChange={(e) => setAccept(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-amber-500"
                />
                <span>
                  J’accepte que France Courtier enregistre ces informations et le résultat de ma simulation
                  pour me recontacter au sujet de ce projet. Voir la{" "}
                  <Link href="/politique-de-confidentialite" className="underline hover:text-neutral-900">
                    politique de confidentialité
                  </Link>
                  .
                </span>
              </label>
              {error ? (
                <p role="alert" className="text-sm text-rose-600 sm:col-span-2">
                  {error}
                </p>
              ) : null}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
                  {open === "email" ? "Recevoir ma simulation" : "Être rappelé"}
                </button>
              </div>
            </div>
          </motion.form>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
