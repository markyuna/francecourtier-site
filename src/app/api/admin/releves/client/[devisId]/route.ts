import JSZip from "jszip";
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

/**
 * Converts every bank statement of a devis and returns the workbooks in a ZIP.
 * Statements that cannot be read are listed in "A LIRE.txt" instead.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/admin/releves/client/[devisId]">) {
  const {devisId} = await ctx.params;
  const id = Number(devisId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({message: "Identifiant de demande invalide."}, {status: 400});
  }

  try {
    const client = await getDevisClient(id);
    if (!client) return NextResponse.json({message: "Demande introuvable."}, {status: 404});

    const {data, error} = await getSupabaseAdmin()
      .from("devis_request_files")
      .select(BANK_FILE_COLUMNS)
      .eq("devis_request_id", id)
      .eq("category", "bank")
      .order("created_at", {ascending: true});
    if (error) throw new Error(error.message);
    const files = (data ?? []) as BankFileRow[];
    if (files.length === 0) {
      return NextResponse.json({message: "Aucun relevé bancaire pour cette demande."}, {status: 404});
    }

    const zip = new JSZip();
    const used = new Set<string>();
    const failures: string[] = [];
    for (const file of files) {
      try {
        const {buffer, fileName} = await buildWorkbookForFile(file, client);
        let name = fileName;
        for (let i = 2; used.has(name); i += 1) name = fileName.replace(/\.xlsx$/, ` (${i}).xlsx`);
        used.add(name);
        zip.file(name, buffer);
      } catch (err) {
        failures.push(`- ${file.file_name} : ${errorMessage(err).message}`);
      }
    }

    if (used.size === 0) {
      return NextResponse.json(
        {message: `Aucun relevé n’a pu être converti.\n${failures.join("\n")}`},
        {status: 422},
      );
    }
    if (failures.length) {
      zip.file("A LIRE.txt", `Relevés non convertis :\r\n${failures.join("\r\n")}\r\n`);
    }

    const content = await zip.generateAsync({type: "uint8array"});
    return new NextResponse(content as Uint8Array<ArrayBuffer>, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": attachmentHeader(`Relevés Excel - ${client.full_name}.zip`.replace(/[\\/:*?"<>|]+/g, " ")),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const {message, status} = errorMessage(error);
    return NextResponse.json({message}, {status});
  }
}
