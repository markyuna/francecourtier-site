"use client";

import {useMemo, useState} from "react";
import {
  AlertTriangle,
  CalendarDays,
  FileArchive,
  FileSpreadsheet,
  FileText,
  ImageIcon,
  Info,
  Loader2,
  Mail,
  Search,
} from "lucide-react";

export type ReleveFile = {
  id: number;
  createdAt: string;
  name: string;
  size: number | null;
  isPdf: boolean;
};

export type ReleveClient = {
  id: number;
  createdAt: string;
  fullName: string;
  email: string;
  projectType: string | null;
  status: string;
  files: ReleveFile[];
};

const PROJECT_TYPES: Record<string, string> = {
  "achat-residence-principale": "Achat résidence principale",
  "investissement-locatif": "Investissement locatif",
  "rachat-credit": "Rachat de crédit",
  "assurance-emprunteur": "Assurance emprunteur",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {dateStyle: "medium"}).format(new Date(value));
}

function formatSize(bytes: number | null) {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

/** File name from Content-Disposition (RFC 5987 first). */
function fileNameFrom(response: Response, fallback: string) {
  const header = response.headers.get("Content-Disposition") ?? "";
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8) return decodeURIComponent(utf8[1]);
  const plain = /filename="([^"]+)"/i.exec(header);
  return plain ? plain[1] : fallback;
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

/** Downloads a generated file; the error message from the API is shown inline. */
function useDownload() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function download(url: string, fallbackName: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(url, {cache: "no-store"});
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {message?: string} | null;
        throw new Error(body?.message ?? "La conversion a échoué.");
      }
      saveBlob(await res.blob(), fileNameFrom(res, fallbackName));
    } catch (err) {
      setError(err instanceof Error ? err.message : "La conversion a échoué.");
    } finally {
      setLoading(false);
    }
  }

  return {loading, error, download};
}

function FileRow({file}: {file: ReleveFile}) {
  const {loading, error, download} = useDownload();
  const size = formatSize(file.size);

  return (
    <li className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              file.isPdf ? "bg-orange-500/10 text-orange-500" : "bg-neutral-200/70 text-neutral-500"
            }`}
          >
            {file.isPdf ? <FileText className="h-5 w-5" aria-hidden /> : <ImageIcon className="h-5 w-5" aria-hidden />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-neutral-900" title={file.name}>
              {file.name}
            </p>
            <p className="text-xs text-neutral-500">
              {file.isPdf ? "PDF" : "Image"}
              {size ? ` · ${size}` : ""} · reçu le {formatDate(file.createdAt)}
            </p>
          </div>
        </div>

        {file.isPdf ? (
          <button
            type="button"
            onClick={() => download(`/api/admin/releves/fichier/${file.id}`, `${file.name}.xlsx`)}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden />
            )}
            {loading ? "Conversion…" : "Télécharger l’Excel"}
          </button>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-500">
            <Info className="h-3.5 w-3.5" aria-hidden />
            Image : lecture impossible, demandez le PDF
          </span>
        )}
      </div>

      {error ? (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </li>
  );
}

function ClientCard({client}: {client: ReleveClient}) {
  const {loading, error, download} = useDownload();
  const pdfCount = client.files.filter((f) => f.isPdf).length;

  return (
    <article className="rounded-[32px] border border-neutral-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-2">
          <span className="text-xs uppercase tracking-[0.18em] text-neutral-400">#{client.id}</span>
          <h2 className="text-xl font-semibold text-neutral-950">{client.fullName}</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-600">
            <span className="inline-flex min-w-0 items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
              <span className="truncate">{client.email}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-neutral-400" aria-hidden />
              Demande du {formatDate(client.createdAt)}
            </span>
            {client.projectType ? (
              <span className="text-neutral-500">{PROJECT_TYPES[client.projectType] ?? client.projectType}</span>
            ) : null}
          </div>
        </div>

        {pdfCount > 1 ? (
          <button
            type="button"
            onClick={() => download(`/api/admin/releves/client/${client.id}`, `Relevés Excel - ${client.fullName}.zip`)}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <FileArchive className="h-3.5 w-3.5" aria-hidden />
            )}
            {loading ? "Conversion…" : `Tous les Excel (${pdfCount}) en .zip`}
          </button>
        ) : null}
      </div>

      {error ? (
        <p className="mt-4 whitespace-pre-line rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <ul className="mt-5 space-y-3">
        {client.files.map((file) => (
          <FileRow key={file.id} file={file} />
        ))}
      </ul>
    </article>
  );
}

export default function RelevesDashboard({
  clients,
  errorMessage,
}: {
  clients: ReleveClient[];
  errorMessage: string | null;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      [c.fullName, c.email, String(c.id), ...c.files.map((f) => f.name)].join(" ").toLowerCase().includes(q),
    );
  }, [clients, query]);

  const stats = useMemo(() => {
    const files = clients.flatMap((c) => c.files);
    return {
      clients: clients.length,
      files: files.length,
      pdf: files.filter((f) => f.isPdf).length,
      images: files.filter((f) => !f.isPdf).length,
    };
  }, [clients]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
      <div className="space-y-6">
        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[
            {label: "Clients avec relevés", value: stats.clients},
            {label: "Relevés reçus", value: stats.files},
            {label: "PDF convertibles", value: stats.pdf},
            {label: "Photos / scans", value: stats.images},
          ].map((tile) => (
            <div key={tile.label} className="rounded-[28px] border border-neutral-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-neutral-500">{tile.label}</p>
              <p className="mt-2 text-3xl font-semibold text-neutral-950">{tile.value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-[28px] border border-orange-200 bg-orange-50/60 p-5 text-sm text-neutral-700 shadow-sm">
          <p className="flex items-start gap-2">
            <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" aria-hidden />
            <span>
              Chaque relevé PDF est lu sur le serveur (rien n’est envoyé à un service externe) et converti en Excel :
              une feuille <strong>Opérations</strong> (débits, crédits, solde courant), une <strong>Synthèse</strong>{" "}
              (soldes, contrôle avec le solde imprimé, revenus, crédits, incidents, jeux d’argent, synthèse mensuelle)
              et une feuille <strong>Catégories</strong>. Tous les totaux sont des formules : corrigez une ligne ou une
              catégorie, tout se recalcule. Vérifiez toujours la ligne « Écart » de la synthèse.
            </span>
          </p>
        </section>

        <section className="rounded-[32px] border border-neutral-200 bg-white p-4 shadow-sm md:p-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher par nom, email, n° de demande ou fichier..."
              className="w-full rounded-2xl border border-neutral-200 bg-white py-3 pl-11 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400"
            />
          </div>
        </section>

        {errorMessage ? (
          <section className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-red-700 shadow-sm">
            {errorMessage}
          </section>
        ) : null}

        {filtered.length === 0 ? (
          <section className="rounded-[32px] border border-neutral-200 bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-medium text-neutral-900">Aucun relevé bancaire</p>
            <p className="mt-2 text-sm text-neutral-500">
              {clients.length
                ? "Aucun client ne correspond à votre recherche."
                : "Les relevés transmis dans la rubrique « Relevés bancaires » du formulaire de devis apparaîtront ici."}
            </p>
          </section>
        ) : (
          <section className="space-y-4">
            {filtered.map((client) => (
              <ClientCard key={client.id} client={client} />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
