// src/components/admin/DashboardPartners.tsx
"use client";

import {useState} from "react";
import Link from "next/link";
import {Check, Copy, Link2, Mail, Phone} from "lucide-react";

import {partnerCode, partnerLink} from "@/lib/partners";
import type {PartnerStat} from "@/lib/partner-stats";
import type {PartnerDetails} from "@/types/contact";

const SITE_URL = "https://francecourtier.fr";

export type PartnerApplication = {
  id: number;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  details: PartnerDetails | null;
};

type Props = {
  stats: PartnerStat[] | null;
  statsError: string | null;
  applications: PartnerApplication[];
  initialName: string;
};

const DATE = new Intl.DateTimeFormat("fr-FR", {dateStyle: "medium"});

const th = "pb-2 text-left text-xs font-medium uppercase tracking-wide text-neutral-500";
const thNum = `${th} text-right`;
const td = "py-2.5 text-neutral-700";
const tdNum = "py-2.5 text-right tabular-nums text-neutral-950";

function CopyButton({text, label = "Copier"}: {text: string; label?: string}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          window.prompt("Copiez le lien :", text);
        }
      }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-700"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copié" : label}
    </button>
  );
}

function LinkGenerator({initialName}: {initialName: string}) {
  const [name, setName] = useState(initialName);
  const [customCode, setCustomCode] = useState<string | null>(null);
  const code = customCode ?? partnerCode(name);
  const link = code ? partnerLink(SITE_URL, code) : "";

  return (
    <section className="rounded-[28px] border border-neutral-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex items-center gap-2 text-neutral-950">
        <Link2 className="h-4 w-4" />
        <h2 className="text-base font-semibold">Créer un lien de recommandation</h2>
      </div>
      <p className="mt-1 text-sm text-neutral-500">
        Le partenaire partage ce lien avec ses clients : leurs demandes d’étude arrivent avec son code, et
        apparaissent dans le tableau ci-dessous.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-neutral-700">
          Nom du partenaire
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setCustomCode(null);
            }}
            placeholder="Agence Dupont Immobilier"
            className="mt-1.5 w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400"
          />
        </label>
        <label className="block text-sm font-medium text-neutral-700">
          Code (dans les statistiques)
          <input
            value={code}
            onChange={(e) => setCustomCode(partnerCode(e.target.value))}
            placeholder="agence-dupont-immobilier"
            className="mt-1.5 w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 font-mono text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400"
          />
        </label>
      </div>

      {link ? (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3 sm:flex-row sm:items-center">
          <code className="min-w-0 flex-1 break-all text-xs text-neutral-700">{link}</code>
          <CopyButton text={link} label="Copier le lien" />
        </div>
      ) : null}

      <p className="mt-3 text-xs text-neutral-400">
        Utilisez toujours le même code pour un même partenaire. La demande n’est attribuée que si le client
        l’envoie depuis ce lien (sans passer par une autre page du site).
      </p>
    </section>
  );
}

export default function DashboardPartners({stats, statsError, applications, initialName}: Props) {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-8 md:py-10">
      <LinkGenerator initialName={initialName} />

      <section className="rounded-[28px] border border-neutral-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="text-base font-semibold text-neutral-950">Résultats par partenaire</h2>
        <p className="mt-1 text-sm text-neutral-500">Demandes d’étude reçues par les liens de recommandation, depuis le début.</p>

        {statsError ? (
          <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">{statsError}</p>
        ) : !stats || stats.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">
            Aucune demande reçue par un lien de recommandation pour l’instant.
          </p>
        ) : (
          <div className="relative mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr>
                  <th className={th}>Partenaire (code)</th>
                  <th className={thNum}>Demandes</th>
                  <th className={thNum}>En cours</th>
                  <th className={thNum}>Acceptées</th>
                  <th className={thNum}>Dernière demande</th>
                  <th className={thNum}>
                    <span className="sr-only">Lien</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {stats.map((s) => (
                  <tr key={s.code}>
                    <td className={`${td} font-mono text-xs text-neutral-900`}>{s.code}</td>
                    <td className={tdNum}>{s.devis}</td>
                    <td className={tdNum}>{s.inProgress}</td>
                    <td className={tdNum}>{s.accepted}</td>
                    <td className={tdNum}>{DATE.format(new Date(s.lastAt))}</td>
                    <td className="py-2 text-right">
                      <CopyButton text={partnerLink(SITE_URL, s.code)} label="Lien" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-[28px] border border-neutral-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-neutral-950">Candidatures reçues</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Envoyées depuis la page <Link href="/partenaires" className="underline">/partenaires</Link>. Leur
              suivi se fait dans l’onglet Messages.
            </p>
          </div>
          <Link
            href="/admin/messages"
            className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-700 transition hover:border-neutral-300"
          >
            Voir dans Messages
          </Link>
        </div>

        {applications.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">Aucune candidature pour l’instant.</p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-100">
            {applications.map((a) => {
              const display = a.details?.company || a.name;
              return (
                <li key={a.id} className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-neutral-950">
                      {a.name}
                      {a.details?.company ? <span className="text-neutral-500"> · {a.details.company}</span> : null}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {[a.details?.profession, a.details?.city, DATE.format(new Date(a.created_at))]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={`mailto:${a.email}`} className="inline-flex items-center gap-1 text-xs text-neutral-600 hover:text-orange-600">
                      <Mail className="h-3.5 w-3.5" /> {a.email}
                    </a>
                    {a.phone ? (
                      <a href={`tel:${a.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 text-xs text-neutral-600 hover:text-orange-600">
                        <Phone className="h-3.5 w-3.5" /> {a.phone}
                      </a>
                    ) : null}
                    <Link
                      href={`/admin/partenaires?nom=${encodeURIComponent(display)}`}
                      scroll
                      className="inline-flex items-center gap-1 rounded-full border border-violet-200 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:border-violet-300"
                    >
                      <Link2 className="h-3.5 w-3.5" /> Créer son lien
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
