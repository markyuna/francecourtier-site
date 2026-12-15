"use client";

import {useState} from "react";
import {AnimatePresence, motion} from "framer-motion";
import {CheckCircle2, Loader2, AlertCircle, Send} from "lucide-react";
import clsx from "clsx";
import {track} from "@/lib/analytics/client";
import {LEAD_SOURCES, readUtm} from "@/lib/lead-source";

type FormState = {
  name: string;
  email: string;
  phone: string;
  message: string;
  leadSource: string;
};

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    message: "",
    leadSource: "",
  });

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const {name, value} = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setSuccess(false);
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // UTM lus dans l’URL actuelle (rien n’est stocké sur l’appareil).
        body: JSON.stringify({
          ...formData,
          ...readUtm(new URLSearchParams(window.location.search)),
        }),
      });

      const result = (await response.json()) as {error?: string; success?: boolean};

      if (!response.ok) {
        throw new Error(
          result.error || "Une erreur est survenue lors de l’envoi du message.",
        );
      }

      track("contact_submit");
      setSuccess(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
        leadSource: "",
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible d’envoyer votre demande pour le moment.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium text-neutral-700">
          Nom complet
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          value={formData.name}
          onChange={handleChange}
          placeholder="Votre nom"
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-800 outline-none transition-all duration-300 placeholder:text-neutral-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-400/20"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-neutral-700">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          value={formData.email}
          onChange={handleChange}
          placeholder="exemple@email.com"
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-800 outline-none transition-all duration-300 placeholder:text-neutral-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-400/20"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="phone" className="text-sm font-medium text-neutral-700">
          Téléphone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={handleChange}
          placeholder="06 00 00 00 00"
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-800 outline-none transition-all duration-300 placeholder:text-neutral-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-400/20"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="message" className="text-sm font-medium text-neutral-700">
          Parlez-nous de votre projet en quelques mots
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          value={formData.message}
          onChange={handleChange}
          placeholder="Décrivez votre besoin en quelques mots..."
          className="w-full resize-none rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-800 outline-none transition-all duration-300 placeholder:text-neutral-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-400/20"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="leadSource" className="text-sm font-medium text-neutral-700">
          Comment nous avez-vous connus ?{" "}
          <span className="font-normal text-neutral-400">(facultatif)</span>
        </label>
        <select
          id="leadSource"
          name="leadSource"
          value={formData.leadSource}
          onChange={handleChange}
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-800 outline-none transition-all duration-300 focus:border-amber-500 focus:ring-4 focus:ring-amber-400/20"
        >
          <option value="">Choisir une réponse</option>
          {LEAD_SOURCES.map((source) => (
            <option key={source.value} value={source.value}>
              {source.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={clsx(
          "btn-shine inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300",
          "bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 shadow-[0_14px_40px_rgba(180,83,9,0.28)] hover:-translate-y-0.5",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {loading ? "Envoi en cours..." : "Envoyer ma demande"}
      </button>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{opacity: 0, y: 10, scale: 0.97}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0}}
            className="flex items-start gap-2 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Votre demande a bien été envoyée. Nous vous répondrons rapidement.
            </span>
          </motion.div>
        )}

        {errorMessage && (
          <motion.div
            initial={{opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0}}
            className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}