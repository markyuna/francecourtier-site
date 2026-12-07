import {getSupabaseAdmin} from "@/lib/supabase";
import {buildStatementWorkbook} from "./excel";
import {parseStatement} from "./parse";
import {extractPdfText} from "./pdf";
import {StatementParseError} from "./types";

/** Server-only: reads a client's statement from Storage and returns its workbook. */

export type BankFileRow = {
  id: number;
  created_at: string;
  devis_request_id: number;
  category: string;
  file_name: string;
  file_path: string;
  mime_type: string | null;
};

type DevisClientRow = {full_name: string; email: string | null; phone: string | null};

export const BANK_FILE_COLUMNS = "id, created_at, devis_request_id, category, file_name, file_path, mime_type";

export function isPdf(file: Pick<BankFileRow, "file_name" | "mime_type">): boolean {
  return file.mime_type === "application/pdf" || /\.pdf$/i.test(file.file_name);
}

/** "Relevé - Jean Dupont - releve janvier.xlsx", safe for every file system. */
export function workbookFileName(clientName: string, sourceName: string): string {
  const base = sourceName.replace(/\.[^.]+$/, "");
  return `Relevé - ${clientName} - ${base}.xlsx`.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ");
}

export async function getDevisClient(devisId: number): Promise<DevisClientRow | null> {
  const {data, error} = await getSupabaseAdmin()
    .from("devis_requests")
    .select("full_name, email, phone")
    .eq("id", devisId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as DevisClientRow | null;
}

export async function buildWorkbookForFile(
  file: BankFileRow,
  client: DevisClientRow,
): Promise<{buffer: Buffer; fileName: string; operations: number}> {
  if (!isPdf(file)) {
    throw new StatementParseError(
      "Seuls les relevés au format PDF peuvent être lus localement (les photos et scans ne contiennent pas de texte).",
    );
  }

  const {data, error} = await getSupabaseAdmin().storage.from("devis-documents").download(file.file_path);
  if (error || !data) {
    throw new Error(`Fichier introuvable dans le stockage : ${error?.message ?? "inconnu"}`);
  }

  const pages = await extractPdfText(new Uint8Array(await data.arrayBuffer()));
  const statement = parseStatement(pages, file.created_at);
  const operations = statement.accounts.reduce((sum, account) => sum + account.transactions.length, 0);
  if (operations === 0) {
    throw new StatementParseError(
      "Aucune opération reconnue dans ce PDF : il ne s’agit peut-être pas d’un relevé de compte, ou sa mise en page n’est pas prise en charge.",
    );
  }

  const buffer = await buildStatementWorkbook({
    statement,
    client: {name: client.full_name, email: client.email, phone: client.phone},
    fileName: file.file_name,
  });
  return {buffer, fileName: workbookFileName(client.full_name, file.file_name), operations};
}

/** Content-Disposition with a UTF-8 name and an ASCII fallback. */
export function attachmentHeader(fileName: string): string {
  const ascii = fileName.normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/"/g, "");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

export function errorMessage(error: unknown): {message: string; status: number} {
  if (error instanceof StatementParseError) return {message: error.message, status: 422};
  console.error("Relevés bancaires:", error);
  return {message: "Erreur lors de la conversion du relevé.", status: 500};
}
