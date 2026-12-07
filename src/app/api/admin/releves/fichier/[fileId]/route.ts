import {NextResponse, type NextRequest} from "next/server";
import {getSupabaseAdmin} from "@/lib/supabase";
import {
  BANK_FILE_COLUMNS,
  attachmentHeader,
  buildWorkbookForFile,
  errorMessage,
  getDevisClient,
  type BankFileRow,
} from "@/lib/releves/server";

export const dynamic = "force-dynamic";

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Converts one bank statement (PDF) of a devis into an Excel workbook. */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/admin/releves/fichier/[fileId]">) {
  const {fileId} = await ctx.params;
  const id = Number(fileId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({message: "Identifiant de fichier invalide."}, {status: 400});
  }

  try {
    const {data, error} = await getSupabaseAdmin()
      .from("devis_request_files")
      .select(BANK_FILE_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    const file = data as BankFileRow | null;
    const client = file ? await getDevisClient(file.devis_request_id) : null;
    if (!file || !client) {
      return NextResponse.json({message: "Fichier introuvable."}, {status: 404});
    }

    const {buffer, fileName} = await buildWorkbookForFile(file, client);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": XLSX,
        "Content-Disposition": attachmentHeader(fileName),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const {message, status} = errorMessage(error);
    return NextResponse.json({message}, {status});
  }
}
