import {getDocumentProxy} from "unpdf";
import {StatementParseError, type PdfPageText} from "./types";

/** Positioned text of every page of a PDF (text layer only, no OCR). */
export async function extractPdfText(data: Uint8Array): Promise<PdfPageText[]> {
  let pdf;
  try {
    pdf = await getDocumentProxy(data);
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "PasswordException") {
      throw new StatementParseError("Ce PDF est protégé par un mot de passe : impossible de le lire.");
    }
    throw new StatementParseError("Ce fichier n’est pas un PDF lisible.");
  }

  try {
    const pages: PdfPageText[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const items: PdfPageText["items"] = [];
      for (const item of content.items) {
        if (!("str" in item) || !item.str) continue;
        const [a, b, c, d, x, y] = item.transform as number[];
        // Skip rotated text (side margins, watermarks).
        if (Math.abs(b) > 0.01 || Math.abs(c) > 0.01) continue;
        items.push({
          str: item.str,
          x,
          y,
          width: item.width,
          fontSize: Math.abs(d) || Math.abs(a) || item.height || 10,
        });
      }
      pages.push({page: pageNumber, items});
      page.cleanup();
    }

    const characters = pages.reduce(
      (sum, p) => sum + p.items.reduce((s, i) => s + i.str.trim().length, 0),
      0,
    );
    if (characters < 30) {
      throw new StatementParseError(
        "Ce PDF ne contient pas de texte (document scanné ou photographié) : la lecture locale est impossible.",
      );
    }
    return pages;
  } finally {
    await pdf.loadingTask.destroy();
  }
}
