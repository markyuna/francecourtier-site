import ExcelJS from "exceljs";
import type {ParsedStatement, StatementTransaction} from "./types";

/**
 * Builds the workbook for one bank statement. Every total is an Excel formula
 * on the "Opérations" sheet, so a corrected amount or direction is reflected
 * everywhere. Cached results are written too, for viewers that don't
 * recalculate (previews, mobile).
 *
 * Sheets, in this order: Opérations (every operation read, running balance;
 * opened first), Synthèse (one block per account: balances, controls,
 * indicators; then the monthly table and remarks). A statement can hold
 * several accounts (compte de dépôt + PEA…): their operations follow each
 * other on Opérations, each with its own running balance, and a "Compte"
 * column tells them apart. No categories: the owner doesn't want them.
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

  const multi = statement.accounts.length > 1;
  const sumOf = (list: StatementTransaction[], side: "debit" | "credit") =>
    round2(list.reduce((s, t) => s + (t[side] ?? 0), 0));

  // Row range of each account on Opérations (row 1 = header, no blank rows between accounts).
  let nextRow = 2;
  const accounts = statement.accounts.map((account) => {
    const first = nextRow;
    const last = first + account.transactions.length - 1;
    nextRow = last + 1;
    return {...account, first, last, openingRow: 0};
  });
  const tx = accounts.flatMap((a) => a.transactions);
  const first = 2;
  const last = Math.max(first, nextRow - 1); // keep valid ranges even with no operation
  const col = (letter: string) => `${ref(OPS)}!$${letter}$${first}:$${letter}$${last}`;
  const range = (letter: string, a: {first: number; last: number}) =>
    `${ref(OPS)}!$${letter}$${a.first}:$${letter}$${a.last}`;

  const totalDebit = sumOf(tx, "debit");
  const totalCredit = sumOf(tx, "credit");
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

  // ── Synthèse: header ──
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
  const flagGap = (cell: string) =>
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
  if (multi) put("Comptes", accounts.map((a) => a.name).join(" · "));
  put("Nombre d’opérations", f(`COUNT(${col("A")})`, tx.length));
  const linkRow = put("Détail de tous les mouvements", {
    text: "Voir l’onglet « Opérations »",
    hyperlink: `#${ref(OPS)}!A1`,
  });
  summary.getCell(`B${linkRow}`).font = {color: {argb: "FF2563EB"}, underline: true};

  // A statement usually runs from one month's day N to the next one's: count
  // months from the length of the period, not from the calendar months it touches.
  const periodDays =
    statement.periodStart && statement.periodEnd
      ? (utcDate(statement.periodEnd).getTime() - utcDate(statement.periodStart).getTime()) / 86_400_000 + 1
      : 30;
  const monthCount = Math.max(1, Math.round(periodDays / 30.44));

  // ── Synthèse: one block per account (rows referenced by Opérations) ──
  for (const account of accounts) {
    const list = account.transactions;
    const debit = sumOf(list, "debit");
    const credit = sumOf(list, "credit");
    const opening = account.openingBalance ?? 0;
    const net = round2(credit - debit);
    const computedClosing = round2(opening + net);

    r += 1;
    sectionTitle(summary, r++, multi ? `Compte : ${account.name}` : "Soldes");
    if (!multi && account.name !== "Compte") put("Compte", account.name);
    if (multi) put("Nombre d’opérations", f(`COUNT(${range("A", account)})`, list.length));
    account.openingRow = put(account.openingBalanceDeduced ? "Solde initial (déduit)" : "Solde initial", opening, EUR);
    summary.getCell(`B${account.openingRow}`).fill = {type: "pattern", pattern: "solid", fgColor: {argb: INPUT}};
    const creditRow = put("Total des crédits", f(`SUM(${range("E", account)})`, credit), EUR);
    const debitRow = put("Total des débits", f(`SUM(${range("D", account)})`, debit), EUR);
    const netRow = put("Variation nette", f(`B${creditRow}-B${debitRow}`, net), EUR);
    const calcRow = put("Solde final calculé", f(`B${account.openingRow}+B${netRow}`, computedClosing), EUR);
    summary.getRow(calcRow).font = {bold: true};
    const printedRow = put("Solde final indiqué sur le relevé", account.closingBalance ?? "Non trouvé", EUR);
    flagGap(
      `B${put(
        "Écart (calculé − indiqué)",
        f(
          `IF(ISNUMBER(B${printedRow}),ROUND(B${calcRow}-B${printedRow},2),"—")`,
          account.closingBalance === null ? "—" : round2(computedClosing - account.closingBalance),
        ),
        EUR,
      )}`,
    );
    if (account.declaredTotalCredit !== null) {
      const row = put("Total des crédits indiqué", account.declaredTotalCredit, EUR);
      flagGap(`B${put("Écart crédits", f(`ROUND(B${creditRow}-B${row},2)`, round2(credit - account.declaredTotalCredit)), EUR)}`);
    }
    if (account.declaredTotalDebit !== null) {
      const row = put("Total des débits indiqué", account.declaredTotalDebit, EUR);
      flagGap(`B${put("Écart débits", f(`ROUND(B${debitRow}-B${row},2)`, round2(debit - account.declaredTotalDebit)), EUR)}`);
    }

    // Indicators.
    let running = opening;
    let lowest = opening;
    let overdrawn = 0;
    for (const t of list) {
      running = round2(running + (t.credit ?? 0) - (t.debit ?? 0));
      lowest = Math.min(lowest, running);
      if (running < 0) overdrawn += 1;
    }
    put(`Crédits (moyenne sur ${monthCount} mois)`, f(`ROUND(B${creditRow}/${monthCount},2)`, round2(credit / monthCount)), EUR);
    put(`Débits (moyenne sur ${monthCount} mois)`, f(`ROUND(B${debitRow}/${monthCount},2)`, round2(debit / monthCount)), EUR);
    put("Plus gros crédit", f(`MAX(${range("E", account)})`, Math.max(0, ...list.map((t) => t.credit ?? 0))), EUR);
    put("Plus gros débit", f(`MAX(${range("D", account)})`, Math.max(0, ...list.map((t) => t.debit ?? 0))), EUR);
    put("Solde le plus bas", f(`MIN(B${account.openingRow},${range("G", account)})`, lowest), EUR);
    const overdrawnRow = put("Opérations laissant le compte à découvert", f(`COUNTIF(${range("G", account)},"<0")`, overdrawn));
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
  }

  // ── Opérations ──
  // A Date · B Date de valeur · C Libellé · D Débit · E Crédit · F Montant · G Solde · H Mois
  // · [I Compte, with several accounts] · Page · À vérifier
  ops.columns = [
    {header: "Date", key: "date", width: 12},
    {header: "Date de valeur", key: "valueDate", width: 14},
    {header: "Libellé", key: "label", width: 70},
    {header: "Débit", key: "debit", width: 14},
    {header: "Crédit", key: "credit", width: 14},
    {header: "Montant", key: "amount", width: 14},
    {header: "Solde", key: "balance", width: 15},
    {header: "Mois", key: "month", width: 12},
    ...(multi ? [{header: "Compte", key: "account", width: 34}] : []),
    {header: "Page", key: "page", width: 7},
    {header: "À vérifier", key: "check", width: 14},
  ];
  styleHeader(ops.getRow(1));

  for (const account of accounts) {
    let running = account.openingBalance ?? 0;
    account.transactions.forEach((t, index) => {
      const n = account.first + index;
      const amount = round2((t.credit ?? 0) - (t.debit ?? 0));
      running = round2(running + amount);
      const row = ops.getRow(n);
      row.values = {
        date: utcDate(t.date),
        valueDate: t.valueDate ? utcDate(t.valueDate) : null,
        label: t.label,
        debit: t.debit,
        credit: t.credit,
        amount: f(`E${n}-D${n}`, amount),
        // Each account's running balance starts from its own opening balance.
        balance: f(index === 0 ? `${ref(SUM)}!$B$${account.openingRow}+F${n}` : `G${n - 1}+F${n}`, running),
        month: f(`DATE(YEAR(A${n}),MONTH(A${n}),1)`, utcDate(`${monthKey(t.date)}-01`)),
        ...(multi ? {account: account.name} : {}),
        page: t.page,
        check: t.uncertain ? "Sens deviné" : null,
      };
      row.getCell("check").font = {color: {argb: "FFB45309"}, bold: true};
    });
  }
  ops.getColumn("date").numFmt = DATE;
  ops.getColumn("valueDate").numFmt = DATE;
  ops.getColumn("month").numFmt = "mmm yyyy";
  for (const key of ["debit", "credit", "amount", "balance"]) ops.getColumn(key).numFmt = EUR;
  ops.getRow(1).numFmt = "General";
  ops.autoFilter = {from: "A1", to: {row: last, column: ops.columns.length}};

  // Filter-aware totals under the table.
  const totalRow = ops.getRow(last + 2);
  totalRow.getCell(3).value = "Total (opérations visibles)";
  totalRow.getCell(4).value = f(`SUBTOTAL(109,D${first}:D${last})`, totalDebit);
  totalRow.getCell(5).value = f(`SUBTOTAL(109,E${first}:E${last})`, totalCredit);
  totalRow.getCell(6).value = f(`SUBTOTAL(109,F${first}:F${last})`, round2(totalCredit - totalDebit));
  totalRow.font = {bold: true};
  totalRow.eachCell((cell) => {
    cell.border = {top: {style: "thin", color: {argb: "FF171717"}}};
  });

  // ── Synthèse: monthly table ──
  r += 1;
  sectionTitle(summary, r++, multi ? "Synthèse mensuelle (tous comptes)" : "Synthèse mensuelle", 5);
  const monthHeader = summary.getRow(r++);
  monthHeader.values = ["Mois", "Crédits", "Débits", "Net", "Opérations"];
  styleHeader(monthHeader);
  const monthFirst = r;
  for (const month of months) {
    const inMonth = tx.filter((t) => monthKey(t.date) === month);
    const credit = sumOf(inMonth, "credit");
    const debit = sumOf(inMonth, "debit");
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
    const results = [totalCredit, totalDebit, round2(totalCredit - totalDebit), tx.length];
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
