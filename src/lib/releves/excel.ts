import ExcelJS from "exceljs";
import type {ParsedStatement} from "./types";

/**
 * Builds the workbook for one bank statement. Every total is an Excel formula
 * on the "Opérations" sheet, so a corrected amount or direction is reflected
 * everywhere. Cached results are written too, for viewers that don't
 * recalculate (previews, mobile).
 *
 * Sheets, in this order: Opérations (every operation read, running balance;
 * opened first), Synthèse (balances, controls, indicators, monthly table,
 * remarks). No categories: the owner doesn't want them in the workbook.
 */

export type WorkbookClient = {name: string; email: string | null; phone: string | null};

const OPS = "Opérations";
const SUM = "Synthèse";
const ref = (sheet: string) => `'${sheet}'`;

const EUR = '#,##0.00 "€";[Red]-#,##0.00 "€"';
const DATE = "dd/mm/yyyy";
const ORANGE = "FFF97316";
const LIGHT = "FFFFF7ED";
const INPUT = "FFFEF9C3";
const BORDER: Partial<ExcelJS.Borders> = {
  bottom: {style: "thin", color: {argb: "FFE5E5E5"}},
};

const round2 = (n: number) => Math.round(n * 100) / 100;

function utcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function f(formula: string, result: number | string | Date | null): ExcelJS.CellFormulaValue {
  return result === null ? {formula} : {formula, result};
}

function styleHeader(row: ExcelJS.Row) {
  row.font = {bold: true, color: {argb: "FFFFFFFF"}};
  row.alignment = {vertical: "middle"};
  row.height = 20;
  row.eachCell((cell) => {
    cell.fill = {type: "pattern", pattern: "solid", fgColor: {argb: ORANGE}};
  });
}

function sectionTitle(sheet: ExcelJS.Worksheet, rowNumber: number, title: string, width = 2) {
  const row = sheet.getRow(rowNumber);
  row.getCell(1).value = title;
  row.font = {bold: true, size: 12, color: {argb: "FF9A3412"}};
  for (let c = 1; c <= width; c += 1) {
    row.getCell(c).fill = {type: "pattern", pattern: "solid", fgColor: {argb: LIGHT}};
  }
}

export async function buildStatementWorkbook({
  statement,
  client,
  fileName,
}: {
  statement: ParsedStatement;
  client: WorkbookClient;
  fileName: string;
}): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "France Courtier";
  wb.created = new Date();
  wb.calcProperties.fullCalcOnLoad = true;

  const tx = statement.transactions;
  const first = 2;
  const last = Math.max(first, tx.length + 1); // keep valid ranges even with no operation
  const col = (letter: string) => `${ref(OPS)}!$${letter}$${first}:$${letter}$${last}`;

  // Pre-computed values (cached formula results).
  const totalDebit = round2(tx.reduce((s, t) => s + (t.debit ?? 0), 0));
  const totalCredit = round2(tx.reduce((s, t) => s + (t.credit ?? 0), 0));
  const opening = statement.openingBalance ?? 0;
  const net = round2(totalCredit - totalDebit);
  const computedClosing = round2(opening + net);
  const monthKey = (iso: string) => iso.slice(0, 7);
  const months = [...new Set(tx.map((t) => monthKey(t.date)))].sort();

  // Opérations first: the workbook opens on the full list of movements.
  const ops = wb.addWorksheet(OPS, {views: [{state: "frozen", ySplit: 1}]});
  const summary = wb.addWorksheet(SUM, {views: [{showGridLines: false}]});
  const fitWidth = (orientation: "portrait" | "landscape"): Partial<ExcelJS.PageSetup> => ({
    paperSize: 9, // A4
    orientation,
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
  });
  summary.pageSetup = fitWidth("portrait");
  ops.pageSetup = {...fitWidth("landscape"), printTitlesRow: "1:1"};

  // ── Synthèse: header & balances (rows referenced by Opérations) ──
  summary.columns = [{width: 46}, {width: 32}, {width: 16}, {width: 16}, {width: 16}];
  summary.getCell("A1").value = `Relevé bancaire — ${client.name}`;
  summary.getCell("A1").font = {bold: true, size: 16};
  summary.getCell("A2").value =
    "Lecture automatique d’un PDF : vérifiez les écarts ci-dessous. Les cellules jaunes sont modifiables ; tous les totaux se recalculent.";
  summary.getCell("A2").font = {italic: true, color: {argb: "FF737373"}};

  let r = 4;
  const put = (label: string, value: ExcelJS.CellValue, numFmt?: string) => {
    const row = summary.getRow(r);
    row.getCell(1).value = label;
    const cell = row.getCell(2);
    cell.value = value;
    if (numFmt) cell.numFmt = numFmt;
    row.getCell(1).border = BORDER;
    cell.border = BORDER;
    cell.alignment = {horizontal: "right"};
    return r++;
  };

  sectionTitle(summary, r++, "Informations");
  put("Client", client.name);
  if (client.email) put("E-mail", client.email);
  if (client.phone) put("Téléphone", client.phone);
  put("Fichier", fileName);
  put("Banque (détectée)", statement.bank ?? "Non détectée");
  if (statement.iban) put("IBAN", statement.iban);
  put("Période du", statement.periodStart ? utcDate(statement.periodStart) : "—", DATE);
  put("au", statement.periodEnd ? utcDate(statement.periodEnd) : "—", DATE);
  put("Pages lues", statement.pageCount);
  put("Nombre d’opérations", f(`COUNT(${col("A")})`, tx.length));
  const linkRow = put("Détail de tous les mouvements", {
    text: "Voir l’onglet « Opérations »",
    hyperlink: `#${ref(OPS)}!A1`,
  });
  summary.getCell(`B${linkRow}`).font = {color: {argb: "FF2563EB"}, underline: true};

  r += 1;
  sectionTitle(summary, r++, "Soldes");
  const openingRow = put(
    statement.openingBalanceDeduced ? "Solde initial (déduit)" : "Solde initial",
    opening,
    EUR,
  );
  summary.getCell(`B${openingRow}`).fill = {type: "pattern", pattern: "solid", fgColor: {argb: INPUT}};
  const creditRow = put("Total des crédits", f(`SUM(${col("E")})`, totalCredit), EUR);
  const debitRow = put("Total des débits", f(`SUM(${col("D")})`, totalDebit), EUR);
  const netRow = put("Variation nette", f(`B${creditRow}-B${debitRow}`, net), EUR);
  const calcRow = put("Solde final calculé", f(`B${openingRow}+B${netRow}`, computedClosing), EUR);
  summary.getRow(calcRow).font = {bold: true};
  const printedRow = put("Solde final indiqué sur le relevé", statement.closingBalance ?? "Non trouvé", EUR);
  const gapRow = put(
    "Écart (calculé − indiqué)",
    f(
      `IF(ISNUMBER(B${printedRow}),ROUND(B${calcRow}-B${printedRow},2),"—")`,
      statement.closingBalance === null ? "—" : round2(computedClosing - statement.closingBalance),
    ),
    EUR,
  );
  const gapCells: string[] = [`B${gapRow}`];

  if (statement.declaredTotalDebit !== null || statement.declaredTotalCredit !== null) {
    r += 1;
    sectionTitle(summary, r++, "Contrôle des totaux imprimés");
    if (statement.declaredTotalCredit !== null) {
      const row = put("Total des crédits indiqué", statement.declaredTotalCredit, EUR);
      const gap = put(
        "Écart crédits",
        f(`ROUND(B${creditRow}-B${row},2)`, round2(totalCredit - statement.declaredTotalCredit)),
        EUR,
      );
      gapCells.push(`B${gap}`);
    }
    if (statement.declaredTotalDebit !== null) {
      const row = put("Total des débits indiqué", statement.declaredTotalDebit, EUR);
      const gap = put(
        "Écart débits",
        f(`ROUND(B${debitRow}-B${row},2)`, round2(totalDebit - statement.declaredTotalDebit)),
        EUR,
      );
      gapCells.push(`B${gap}`);
    }
  }
  for (const cell of gapCells) {
    summary.addConditionalFormatting({
      ref: cell,
      rules: [
        {
          type: "expression",
          priority: 1,
          formulae: [`AND(ISNUMBER(${cell}),${cell}<>0)`],
          style: {fill: {type: "pattern", pattern: "solid", bgColor: {argb: "FFFECACA"}}, font: {bold: true, color: {argb: "FFB91C1C"}}},
        },
        {
          type: "expression",
          priority: 2,
          formulae: [`AND(ISNUMBER(${cell}),${cell}=0)`],
          style: {fill: {type: "pattern", pattern: "solid", bgColor: {argb: "FFDCFCE7"}}, font: {color: {argb: "FF15803D"}}},
        },
      ],
    });
  }

  // ── Opérations ──
  // A Date · B Date de valeur · C Libellé · D Débit · E Crédit · F Montant · G Solde · H Mois · I Page · J À vérifier
  ops.columns = [
    {header: "Date", key: "date", width: 12},
    {header: "Date de valeur", key: "valueDate", width: 14},
    {header: "Libellé", key: "label", width: 70},
    {header: "Débit", key: "debit", width: 14},
    {header: "Crédit", key: "credit", width: 14},
    {header: "Montant", key: "amount", width: 14},
    {header: "Solde", key: "balance", width: 15},
    {header: "Mois", key: "month", width: 12},
    {header: "Page", key: "page", width: 7},
    {header: "À vérifier", key: "check", width: 14},
  ];
  styleHeader(ops.getRow(1));

  let running = opening;
  let lowest = opening;
  let overdrawn = 0;
  tx.forEach((t, index) => {
    const n = first + index;
    const amount = round2((t.credit ?? 0) - (t.debit ?? 0));
    running = round2(running + amount);
    lowest = Math.min(lowest, running);
    if (running < 0) overdrawn += 1;
    const row = ops.getRow(n);
    row.values = {
      date: utcDate(t.date),
      valueDate: t.valueDate ? utcDate(t.valueDate) : null,
      label: t.label,
      debit: t.debit,
      credit: t.credit,
      amount: f(`E${n}-D${n}`, amount),
      balance: f(index === 0 ? `${ref(SUM)}!$B$${openingRow}+F${n}` : `G${n - 1}+F${n}`, running),
      month: f(`DATE(YEAR(A${n}),MONTH(A${n}),1)`, utcDate(`${monthKey(t.date)}-01`)),
      page: t.page,
      check: t.uncertain ? "Sens deviné" : null,
    };
    row.getCell("check").font = {color: {argb: "FFB45309"}, bold: true};
  });
  ops.getColumn("date").numFmt = DATE;
  ops.getColumn("valueDate").numFmt = DATE;
  ops.getColumn("month").numFmt = "mmm yyyy";
  for (const key of ["debit", "credit", "amount", "balance"]) ops.getColumn(key).numFmt = EUR;
  ops.getRow(1).numFmt = "General";
  ops.autoFilter = {from: "A1", to: `J${last}`};

  // Filter-aware totals under the table.
  const totalRow = ops.getRow(last + 2);
  totalRow.getCell(3).value = "Total (opérations visibles)";
  totalRow.getCell(4).value = f(`SUBTOTAL(109,D${first}:D${last})`, totalDebit);
  totalRow.getCell(5).value = f(`SUBTOTAL(109,E${first}:E${last})`, totalCredit);
  totalRow.getCell(6).value = f(`SUBTOTAL(109,F${first}:F${last})`, net);
  totalRow.font = {bold: true};
  totalRow.eachCell((cell) => {
    cell.border = {top: {style: "thin", color: {argb: "FF171717"}}};
  });

  // ── Synthèse: indicators ──
  r += 1;
  sectionTitle(summary, r++, "Indicateurs pour l’étude");
  // A statement usually runs from one month's day N to the next one's: count
  // months from the length of the period, not from the calendar months it touches.
  const periodDays =
    statement.periodStart && statement.periodEnd
      ? (utcDate(statement.periodEnd).getTime() - utcDate(statement.periodStart).getTime()) / 86_400_000 + 1
      : 30;
  const monthCount = Math.max(1, Math.round(periodDays / 30.44));
  put(
    `Crédits (moyenne sur ${monthCount} mois)`,
    f(`ROUND(B${creditRow}/${monthCount},2)`, round2(totalCredit / monthCount)),
    EUR,
  );
  put(
    `Débits (moyenne sur ${monthCount} mois)`,
    f(`ROUND(B${debitRow}/${monthCount},2)`, round2(totalDebit / monthCount)),
    EUR,
  );
  put("Plus gros crédit", f(`MAX(${col("E")})`, tx.length ? Math.max(0, ...tx.map((t) => t.credit ?? 0)) : 0), EUR);
  put("Plus gros débit", f(`MAX(${col("D")})`, tx.length ? Math.max(0, ...tx.map((t) => t.debit ?? 0)) : 0), EUR);
  put("Solde le plus bas", f(`MIN(B${openingRow},${col("G")})`, tx.length ? lowest : opening), EUR);
  const overdrawnRow = put(
    "Opérations laissant le compte à découvert",
    f(`COUNTIF(${col("G")},"<0")`, overdrawn),
  );
  summary.addConditionalFormatting({
    ref: `B${overdrawnRow}`,
    rules: [
      {
        type: "cellIs",
        operator: "greaterThan",
        priority: 3,
        formulae: ["0"],
        style: {font: {bold: true, color: {argb: "FFB91C1C"}}},
      },
    ],
  });

  // ── Synthèse: monthly table ──
  r += 1;
  sectionTitle(summary, r++, "Synthèse mensuelle", 5);
  const monthHeader = summary.getRow(r++);
  monthHeader.values = ["Mois", "Crédits", "Débits", "Net", "Opérations"];
  styleHeader(monthHeader);
  const monthFirst = r;
  for (const month of months) {
    const inMonth = tx.filter((t) => monthKey(t.date) === month);
    const credit = round2(inMonth.reduce((s, t) => s + (t.credit ?? 0), 0));
    const debit = round2(inMonth.reduce((s, t) => s + (t.debit ?? 0), 0));
    const row = summary.getRow(r);
    row.getCell(1).value = utcDate(`${month}-01`);
    row.getCell(1).numFmt = "mmmm yyyy";
    row.getCell(1).alignment = {horizontal: "left"};
    row.getCell(2).value = f(`SUMIFS(${col("E")},${col("H")},$A${r})`, credit);
    row.getCell(3).value = f(`SUMIFS(${col("D")},${col("H")},$A${r})`, debit);
    row.getCell(4).value = f(`B${r}-C${r}`, round2(credit - debit));
    row.getCell(5).value = f(`COUNTIFS(${col("H")},$A${r})`, inMonth.length);
    for (let c = 2; c <= 4; c += 1) row.getCell(c).numFmt = EUR;
    row.eachCell((cell) => (cell.border = BORDER));
    r += 1;
  }
  if (months.length) {
    const row = summary.getRow(r);
    row.getCell(1).value = "Total";
    const results = [totalCredit, totalDebit, net, tx.length];
    (["B", "C", "D", "E"] as const).forEach((letter, i) => {
      const cell = row.getCell(i + 2);
      cell.value = f(`SUM(${letter}${monthFirst}:${letter}${r - 1})`, results[i]);
      if (i < 3) cell.numFmt = EUR;
    });
    row.font = {bold: true};
    r += 1;
  } else {
    summary.getCell(`A${r++}`).value = "Aucune opération lue.";
  }

  // ── Synthèse: remarks ──
  r += 1;
  sectionTitle(summary, r++, "Remarques de lecture");
  const remarks = statement.warnings.length ? statement.warnings : ["Aucune anomalie de lecture détectée."];
  for (const remark of remarks) {
    summary.getCell(`A${r++}`).value = `• ${remark}`;
  }

  const buffer = await wb.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
