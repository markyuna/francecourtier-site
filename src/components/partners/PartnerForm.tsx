// src/components/partners/PartnerForm.tsx
"use client";

import {useState, type ChangeEvent, type FormEvent} from "react";
import Link from "next/link";
import {AlertCircle, CheckCircle2, Loader2, Send} from "lucide-react";

import {track} from "@/lib/analytics/client";
import {PARTNER_PROFESSIONS} from "@/lib/partners";

const inputClass =
  "w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-800 outline-none transition-all duration-300 placeholder:text-neutral-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-400/20";

const EMPTY = {
  name: "",
  company: "",
  profession: "agent-immobilier",
  city: "",
  email: "",
  phone: "",
  message: "",
};

export default function PartnerForm() {
  const [values, setValues] = useState(EMPTY);
  const [accept, setAccept] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setValues((current) => ({...current, [event.target.name]: event.target.value}));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/partenaires", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({...values, acceptPrivacy: accept}),
      });
      const data = (await response.json().catch(() => ({}))) as {error?: string};
      if (!response.ok) throw new Error(data.error || "Impossible d’envoyer votre demande.");
      track("partenaire_submit", {profession: values.profession});
      setSuccess(true);
      setValues(EMPTY);
      setAccept(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d’envoyer votre demande.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 px-4 py-4 text-sm text-green-800">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p>
          Merci ! Votre demande est bien reçue. Nous vous appelons rapidement pour faire connaissance et vous
          transmettre votre lien de recommandation.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-2 sm:col-span-2">
        <label htmlFor="partner-name" className="text-sm font-medium text-neutral-700">
          Nom et prénom
        </label>
        <input id="partner-name" name="name" required autoComplete="name" value={values.name} onChange={handleChange} className={inputClass} />
      </div>

      <div className="space-y-2">
        <label htmlFor="partner-company" className="text-sm font-medium text-neutral-700">
          Société <span className="font-normal text-neutral-400">(facultatif)</span>
        </label>
        <input id="partner-company" name="company" autoComplete="organization" value={values.company} onChange={handleChange} className={inputClass} />
      </div>

      <div className="space-y-2">
        <label htmlFor="partner-profession" className="text-sm font-medium text-neutral-700">
          Profession
        </label>
        <select id="partner-profession" name="profession" value={values.profession} onChange={handleChange} className={inputClass}>
          {PARTNER_PROFESSIONS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label htmlFor="partner-email" className="text-sm font-medium text-neutral-700">
          E-mail
        </label>
        <input id="partner-email" name="email" type="email" required autoComplete="email" value={values.email} onChange={handleChange} className={inputClass} />
      </div>

      <div className="space-y-2">
        <label htmlFor="partner-phone" className="text-sm font-medium text-neutral-700">
          Téléphone
        </label>
        <input id="partner-phone" name="phone" type="tel" required autoComplete="tel" value={values.phone} onChange={handleChange} className={inputClass} />
      </div>

      <div className="space-y-2 sm:col-span-2">
        <label htmlFor="partner-city" className="text-sm font-medium text-neutral-700">
          Ville <span className="font-normal text-neutral-400">(facultatif)</span>
        </label>
        <input id="partner-city" name="city" autoComplete="address-level2" value={values.city} onChange={handleChange} className={inputClass} />
      </div>

      <div className="space-y-2 sm:col-span-2">
        <label htmlFor="partner-message" className="text-sm font-medium text-neutral-700">
          Message <span className="font-normal text-neutral-400">(facultatif)</span>
        </label>
        <textarea
          id="partner-message"
          name="message"
          rows={4}
          value={values.message}
          onChange={handleChange}
          placeholder="Votre activité, votre secteur, le type de clients que vous accompagnez…"
          className={`${inputClass} resize-none`}
        />
      </div>

      <label className="flex items-start gap-3 text-xs leading-5 text-neutral-600 sm:col-span-2">
        <input
          type="checkbox"
          required
          checked={accept}
          onChange={(e) => setAccept(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-amber-500"
        />
        <span>
          J’accepte que France Courtier utilise ces informations pour me recontacter au sujet d’un partenariat.
          Voir la{" "}
          <Link href="/politique-de-confidentialite" className="underline hover:text-neutral-900">
            politique de confidentialité
          </Link>
          .
        </span>
      </label>

      {error ? (
        <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="btn-shine inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_40px_rgba(180,83,9,0.28)] transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
        {loading ? "Envoi en cours..." : "Devenir partenaire"}
      </button>
    </form>
  );
}
