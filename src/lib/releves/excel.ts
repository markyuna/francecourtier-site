import ExcelJS from "exceljs";
import type {ParsedStatement, StatementTransaction} from "./types";

/**
 * Builds the workbook for one bank statement: a single sheet, "Relevé", with
 * every operation read (running balance per account) and, under the table, a
 * short synthesis per account: opening balance (editable, yellow) and the
 * credit / debit totals and the closing balance. That's all the owner wants in it: no categories, no
 * monthly table, no indicators.
 *
 * Totals and balances are Excel formulas, so a corrected amount or direction
 * is reflected everywhere. Cached results are written too, for viewers that
 * don't recalculate (previews, mobile). A statement can hold several accounts
 * (compte de dépôt + PEA…): their operations follow each other, a "Compte"
 * column tells them apart, and each gets its own synthesis block.
 */

export type WorkbookClient = {name: string; email: string | null; phone: string | null};

const SHEET = "Relevé";

const EUR = '#,##0.00 "€";[Red]-#,##0.00 "€"';
const DATE = "dd/mm/yyyy";
const ORANGE = "FFF97316";
const LIGHT = "FFFFF7ED";
const INPUT = "FFFEF9C3";
const LINE = {style: "thin", color: {argb: "FFE5E5E5"}} as const;

const round2 = (n: number) => Math.round(n * 100) / 100;

function utcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function f(formula: string, result: number): ExcelJS.CellFormulaValue {
  return {formula, result};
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
  wb.title = `Relevé bancaire — ${client.name}`;
  wb.subject = fileName;
  wb.calcProperties.fullCalcOnLoad = true;

  const multi = statement.accounts.length > 1;
  const sumOf = (list: StatementTransaction[], side: "debit" | "credit") =>
    round2(list.reduce((s, t) => s + (t[side] ?? 0), 0));

  // Rows of each account's operations (row 1 = header, accounts follow each other).
  let nextRow = 2;
  const accounts = statement.accounts.map((account) => {
    const first = nextRow;
    const last = first + account.transactions.length - 1;
    nextRow = last + 1;
    return {...account, first, last, openingRow: 0};
  });
  const lastOp = Math.max(2, nextRow - 1);

  // The synthesis sits under the table, after one blank row; the running
  // balances refer to its opening-balance cells, so lay it out first.
  let r = lastOp + 2;
  const blocks = accounts.map((account) => {
    const titleRow = r;
    account.openingRow = titleRow + 1;
    r = titleRow + 5 + 1; // title, opening, credits, debits, closing, blank
    return {account, titleRow};
  });

  const sheet = wb.addWorksheet(SHEET, {views: [{state: "frozen", ySplit: 1}]});
  sheet.pageSetup = {
    paperSize: 9, // A4
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    printTitlesRow: "1:1",
  };

  // A Date · B Date de valeur · C Libellé · D Débit · E Crédit · F Montant · G Solde
  // · [H Compte, with several accounts] · Page · À vérifier
  sheet.columns = [
    {header: "Date", key: "date", width: 12},
    {header: "Date de valeur", key: "valueDate", width: 14},
    {header: "Libellé", key: "label", width: 70},
    {header: "Débit", key: "debit", width: 16},
    {header: "Crédit", key: "credit", width: 16},
    {header: "Montant", key: "amount", width: 16},
    {header: "Solde", key: "balance", width: 16},
    ...(multi ? [{header: "Compte", key: "account", width: 34}] : []),
    {header: "Page", key: "page", width: 7},
    {header: "À vérifier", key: "check", width: 14},
  ];
  const header = sheet.getRow(1);
  header.font = {bold: true, color: {argb: "FFFFFFFF"}};
  header.alignment = {vertical: "middle"};
  header.height = 20;
  header.eachCell((cell) => {
    cell.fill = {type: "pattern", pattern: "solid", fgColor: {argb: ORANGE}};
  });

  for (const account of accounts) {
    let running = account.openingBalance ?? 0;
    account.transactions.forEach((t, index) => {
      const n = account.first + index;
      const amount = round2((t.credit ?? 0) - (t.debit ?? 0));
      running = round2(running + amount);
      const row = sheet.getRow(n);
      row.values = {
        date: utcDate(t.date),
        valueDate: t.valueDate ? utcDate(t.valueDate) : null,
        label: t.label,
        debit: t.debit,
        credit: t.credit,
        amount: f(`E${n}-D${n}`, amount),
        // Each account's running balance starts from its own opening balance.
        balance: f(index === 0 ? `$D$${account.openingRow}+F${n}` : `G${n - 1}+F${n}`, running),
        ...(multi ? {account: account.name} : {}),
        page: t.page,
        check: t.uncertain ? "Sens deviné" : null,
      };
      for (const key of ["date", "valueDate"]) row.getCell(key).numFmt = DATE;
      for (const key of ["debit", "credit", "amount", "balance"]) row.getCell(key).numFmt = EUR;
      row.getCell("check").font = {color: {argb: "FFB45309"}, bold: true};
    });
  }
  sheet.autoFilter = {from: "A1", to: {row: lastOp, column: sheet.columns.length}};

  // ── Synthesis under the table: label in C, amount in D ──
  for (const {account, titleRow} of blocks) {
    const title = sheet.getRow(titleRow);
    title.getCell(3).value = multi ? `Synthèse — ${account.name}` : "Synthèse";
    title.font = {bold: true, size: 12, color: {argb: "FF9A3412"}};
    for (const c of [3, 4]) {
      title.getCell(c).fill = {type: "pattern", pattern: "solid", fgColor: {argb: LIGHT}};
      title.getCell(c).border = {top: {style: "thin", color: {argb: "FF171717"}}};
    }

    const empty = account.transactions.length === 0;
    const o = account.openingRow;
    const credit = sumOf(account.transactions, "credit");
    const debit = sumOf(account.transactions, "debit");
    const closing = round2((account.openingBalance ?? 0) + credit - debit);
    const rows: [string, ExcelJS.CellValue][] = [
      [account.openingBalanceDeduced ? "Solde initial (déduit)" : "Solde initial", account.openingBalance ?? 0],
      [
        "Total des crédits",
        empty ? 0 : f(`SUM(E${account.first}:E${account.last})`, credit),
      ],
      [
        "Total des débits",
        empty ? 0 : f(`SUM(D${account.first}:D${account.last})`, debit),
      ],
      // Same as the last running balance of the account.
      ["Solde final", f(`D${o}+D${o + 1}-D${o + 2}`, closing)],
    ];
    rows.forEach(([label, value], i) => {
      const row = sheet.getRow(account.openingRow + i);
      const labelCell = row.getCell(3);
      const valueCell = row.getCell(4);
      labelCell.value = label;
      labelCell.font = {bold: true};
      valueCell.value = value;
      valueCell.numFmt = EUR;
      valueCell.font = {bold: true};
      labelCell.border = {bottom: LINE};
      valueCell.border = {bottom: LINE};
    });
    // The opening balance is the one input: edit it and every balance follows.
    sheet.getCell(`D${account.openingRow}`).fill = {type: "pattern", pattern: "solid", fgColor: {argb: INPUT}};
  }

  const buffer = await wb.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
