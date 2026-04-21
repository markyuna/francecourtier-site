"use client";

import {useState} from "react";

export default function ContactForm() {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-black/5 p-6">
      <div>
        <label className="mb-2 block text-sm font-medium">Nom</label>
        <input
          name="name"
          type="text"
          className="w-full rounded-2xl border border-black/10 px-4 py-3 outline-none"
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Email</label>
        <input
          name="email"
          type="email"
          className="w-full rounded-2xl border border-black/10 px-4 py-3 outline-none"
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Téléphone</label>
        <input
          name="phone"
          type="tel"
          className="w-full rounded-2xl border border-black/10 px-4 py-3 outline-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Votre projet</label>
        <textarea
          name="message"
          rows={5}
          className="w-full rounded-2xl border border-black/10 px-4 py-3 outline-none"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex rounded-full bg-neutral-950 px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {loading ? "Envoi..." : "Envoyer ma demande"}
      </button>
    </form>
  );
}