import {looksLikeCredit, normalizeText} from "./text";
import type {ParsedStatement, PdfPageText, PdfTextItem, StatementAccount, StatementTransaction} from "./types";

/**
 * Generic reader for French bank statements (relevés de compte), working on
 * the positioned text of a PDF. No bank-specific template: it relies on what
 * almost every statement shares.
 *
 * - An operation line starts with a date (05/01, 05.01.26, 05/01/2026, 5 janv.)
 *   and ends with one or more amounts (1 234,56).
 * - The direction comes from the column the amount sits under ("Débit" /
 *   "Crédit", or a signed "Montant" column), else from an explicit sign, else
 *   from the running balance, else it is guessed from the label and flagged.
 * - Lines below an operation, with no date and no amount, continue its label.
 * - "Ancien / nouveau solde" and "Total" lines give the balances and the
 *   printed totals, used as controls in the workbook.
 */

type Segment = {text: string; x: number; xEnd: number};

type Line = {page: number; y: number; fontSize: number; segments: Segment[]; text: string};

type ColumnKind = "debit" | "credit" | "amount" | "balance";

type Column = {kind: ColumnKind; center: number; right: number};

type Amount = {value: number; sign: -1 | 0 | 1; x: number; xEnd: number};

// ── Small parsers ──────────────────────────────────────────────────────

const MONTHS: Record<string, number> = {
  janv: 1, jan: 1, janvier: 1,
  fevr: 2, fev: 2, fevrier: 2,
  mars: 3, mar: 3,
  avr: 4, avril: 4,
  mai: 5,
  juin: 6,
  juil: 7, juillet: 7,
  aout: 8,
  sept: 9, sep: 9, septembre: 9,
  oct: 10, octobre: 10,
  nov: 11, novembre: 11,
  dec: 12, decembre: 12,
};

const MONTH_NAME = "janv(?:ier)?|jan|fevr(?:ier)?|fev|mars?|avr(?:il)?|mai|juin|juil(?:let)?|aout|sept(?:embre)?|sep|oct(?:obre)?|nov(?:embre)?|dec(?:embre)?";

/** A date at the very start of the (normalised) text. */
const LEADING_DATE = new RegExp(
  `^(\\d{1,2})(?:[/.\\-](\\d{1,2})(?:[/.\\-](\\d{4}|\\d{2}))?|\\s+(${MONTH_NAME})\\.?(?:\\s+(\\d{4}))?)(?=\\s|$)`,
);

const FULL_DATE = new RegExp(
  `\\b(\\d{1,2})(?:[/.\\-](\\d{1,2})[/.\\-](\\d{4}|\\d{2})|\\s+(${MONTH_NAME})\\.?\\s+(\\d{4}))\\b`,
  "g",
);

type PartialDate = {day: number; month: number; year: number | null};

function toYear(raw: string | undefined): number | null {
  if (!raw) return null;
  const n = Number(raw);
  return raw.length === 2 ? 2000 + n : n;
}

function buildDate(day: string, month: string | undefined, year: string | undefined, monthName?: string, yearOfName?: string): PartialDate | null {
  const d = Number(day);
  const m = month ? Number(month) : monthName ? MONTHS[monthName] : NaN;
  if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12)) return null;
  return {day: d, month: m, year: toYear(year ?? yearOfName)};
}

/** Reads a leading date; returns it with the length of text consumed. */
function readLeadingDate(normalized: string): {date: PartialDate; length: number} | null {
  const match = LEADING_DATE.exec(normalized);
  if (!match) return null;
  // "05 12,50" is not a date: a bare day needs a month name.
  const date = buildDate(match[1], match[2], match[3], match[4], match[5]);
  if (!date) return null;
  return {date, length: match[0].length};
}

function isoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function toTime(iso: string): number {
  return Date.parse(`${iso}T00:00:00Z`);
}

const AMOUNT =
  /^([+-])?\s*(\d{1,3}(?:[ .  ]\d{3})+|\d+)([,.])(\d{2})\s*(?:€|eur)?\s*([+-]|cr|db|c|d)?$/i;

/**
 * Parses "1 234,56", "-12,50", "1.234,56 €", "12,50-", "12,50 CR".
 * With `commaDecimals` (French statements), "14.09" is not an amount: it is a
 * date, typically in the "Valeur" column.
 */
export function parseAmount(raw: string, commaDecimals = false): {value: number; sign: -1 | 0 | 1} | null {
  const text = raw.replace(/[  ]/g, " ").replace(/^€\s*/, "").trim();
  const match = AMOUNT.exec(text);
  if (!match) return null;
  const [, lead, intPart, separator, decimals, trail] = match;
  if (commaDecimals && separator === ".") return null;
  const value = Number(`${intPart.replace(/[ .]/g, "")}.${decimals}`);
  if (!Number.isFinite(value)) return null;
  const marker = (lead ?? trail ?? "").toLowerCase();
  const sign = marker === "-" || marker === "db" || marker === "d" ? -1 : marker === "+" || marker === "cr" || marker === "c" ? 1 : 0;
  return {value, sign};
}

const round2 = (n: number) => Math.round(n * 100) / 100;

// ── Layout: items → lines → segments ───────────────────────────────────

/** Splits items whose text holds wide runs of spaces (one run = several columns). */
function explodeItems(items: PdfTextItem[]): PdfTextItem[] {
  const out: PdfTextItem[] = [];
  for (const item of items) {
    if (!item.str.trim()) continue;
    if (!/\S\s{2,}\S/.test(item.str) || item.str.length === 0) {
      out.push(item);
      continue;
    }
    const charWidth = item.width / item.str.length;
    const re = /\S+(?: \S+)*/g;
    let match: RegExpExecArray | null;
    while ((match = re.exec(item.str))) {
      out.push({
        ...item,
        str: match[0],
        x: item.x + match.index * charWidth,
        width: match[0].length * charWidth,
      });
    }
  }
  return out;
}

function buildLines(page: PdfPageText): Line[] {
  const items = explodeItems(page.items).sort((a, b) => b.y - a.y || a.x - b.x);
  const groups: PdfTextItem[][] = [];
  for (const item of items) {
    const current = groups[groups.length - 1];
    const tolerance = Math.max(2, item.fontSize * 0.45);
    if (current && Math.abs(current[0].y - item.y) <= tolerance) current.push(item);
    else groups.push([item]);
  }

  return groups.map((group) => {
    group.sort((a, b) => a.x - b.x);
    const fontSize = group.reduce((s, i) => s + i.fontSize, 0) / group.length || 10;
    const segments: Segment[] = [];
    for (const item of group) {
      const text = item.str.trim();
      const last = segments[segments.length - 1];
      const gap = last ? item.x - last.xEnd : Infinity;
      // Within ~1 em: same column (words of a label, digits of an amount).
      if (last && gap < fontSize * 1.0) {
        last.text += gap > fontSize * 0.12 || /\s$/.test(item.str) ? ` ${text}` : text;
        last.xEnd = Math.max(last.xEnd, item.x + item.width);
      } else {
        segments.push({text, x: item.x, xEnd: item.x + item.width});
      }
    }
    for (const s of segments) s.text = s.text.replace(/\s+/g, " ");
    return {
      page: page.page,
      y: group[0].y,
      fontSize,
      segments,
      text: segments.map((s) => s.text).join("  "),
    };
  });
}

// ── Column headers ─────────────────────────────────────────────────────

const HEADER_WORDS: {kind: ColumnKind; re: RegExp}[] = [
  {kind: "debit", re: /\b(debits?|sorties?|retraits?|paiements?)\b/g},
  {kind: "credit", re: /\b(credits?|entrees?|depots?|versements?|encaissements?)\b/g},
  {kind: "balance", re: /\bsoldes?\b/g},
  {kind: "amount", re: /\bmontants?\b/g},
];

/**
 * Finds the amount columns on a header line ("Date  Libellé  Débit  Crédit").
 * Works on raw items so that "Débit Crédit" printed close together still gives
 * two positions.
 */
function detectColumns(lineItems: PdfTextItem[]): Column[] | null {
  const found: Column[] = [];
  for (const item of lineItems) {
    // Lower-cased, accents stripped one for one, so indexes still match positions.
    const text = item.str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const charWidth = item.width / Math.max(item.str.length, 1);
    for (const {kind, re} of HEADER_WORDS) {
      re.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = re.exec(text))) {
        const start = item.x + match.index * charWidth;
        const end = start + match[0].length * charWidth;
        found.push({kind, center: (start + end) / 2, right: end});
      }
    }
  }
  const kinds = new Set(found.map((c) => c.kind));
  const all = normalizeText(lineItems.map((i) => i.str).join(" "));
  const looksLikeHeader = /\b(date|libelle|operations?|nature|designation|detail)\b/.test(all);
  if ((kinds.has("debit") && kinds.has("credit")) || (kinds.has("amount") && looksLikeHeader)) {
    // "Montant débit" / "Montant crédit": the debit/credit words carry the position.
    if (kinds.has("debit") && kinds.has("credit")) return found.filter((c) => c.kind !== "amount");
    return found;
  }
  return null;
}

function nearestColumn(amount: Amount, columns: Column[]): Column | null {
  let best: Column | null = null;
  let bestDistance = Infinity;
  const center = (amount.x + amount.xEnd) / 2;
  for (const col of columns) {
    const distance = Math.min(Math.abs(center - col.center), Math.abs(amount.xEnd - col.right));
    if (distance < bestDistance) {
      bestDistance = distance;
      best = col;
    }
  }
  return best;
}

// ── Main ───────────────────────────────────────────────────────────────

const OPENING = /\b(ancien solde|solde precedent|solde initial|solde anterieur|solde (en |au )?debut|solde de depart|solde d.?ouverture)/;
const CLOSING = /\b(nouveau solde|solde final|solde (en |a la )?fin|solde de cloture|solde actuel)/;
const INTERMEDIATE = /\b(report|a reporter|reporte|solde intermediaire|sous.?total|total (de la |par )?page)/;
const TOTAL = /\b(total|totaux|montant des operations)\b/;
const NOISE = /\b(solde|total|totaux|page \d|suite au verso|suite\s*>|rcs\b|capital de|siege social|date\b.*libelle|libelle\b.*date|releve de compte|iban|bic\b)/;

/** Group headings inside the operations table (Caisse d'Épargne): never part of a label. */
const GROUP_HEADING =
  /^(operations? de depot|virements? (recus|emis)|prelevements|retraits( carte bancaire.*)?|paiements differes.*|frais bancaires et cotisations.*|cheques( emis| remis)?|remises? (de )?cheques|operations? diverses|autres operations)$/;

const ACCOUNT_TITLE = /\b(compte|livret|pea|ldds?|plan d.?epargne|cel|pel)\b/;

type Section = {
  name: string | null;
  opening: number | null;
  openingDate: string | null;
  closing: number | null;
  closingDate: string | null;
  totalDebit: number | null;
  totalCredit: number | null;
  pending: Pending[];
};

type Pending = {
  tx: Omit<StatementTransaction, "date" | "valueDate"> & {date: PartialDate; valueDate: PartialDate | null};
  labelX: number;
  y: number;
  fontSize: number;
  continuations: number;
  hasAmount: boolean;
};

const BANKS: [string, RegExp][] = [
  ["Crédit Agricole", /credit agricole|\bca-?[a-z]+\.fr/],
  ["BNP Paribas", /bnp ?paribas/],
  ["Société Générale", /societe generale/],
  ["LCL", /\blcl\b|credit lyonnais/],
  ["Caisse d'Épargne", /caisse d.?epargne/],
  ["Banque Populaire", /banque populaire/],
  ["Crédit Mutuel", /credit mutuel/],
  ["CIC", /\bcic\b/],
  ["La Banque Postale", /banque postale/],
  ["BoursoBank", /boursorama|boursobank/],
  ["Fortuneo", /fortuneo/],
  ["Hello bank!", /hello ?bank/],
  ["ING", /\bing (direct|bank)|\bing\b/],
  ["HSBC", /\bhsbc\b/],
  ["Monabanq", /monabanq/],
  ["BforBank", /bforbank/],
  ["AXA Banque", /axa banque/],
  ["Crédit du Nord", /credit du nord/],
  ["Banque Palatine", /palatine/],
  ["Revolut", /revolut/],
  ["N26", /\bn26\b/],
  ["Qonto", /qonto/],
  ["Shine", /\bshine\b/],
  ["Nickel", /compte.nickel|\bnickel\b/],
  ["Orange Bank", /orange bank/],
  ["Crédit Coopératif", /credit cooperatif/],
  ["Banque de Savoie", /banque de savoie/],
];

/** French bank codes (5 digits after "FR76" in the IBAN, first number of the RIB). */
const BANK_CODES: Record<string, string> = {
  "30004": "BNP Paribas",
  "30003": "Société Générale",
  "30002": "LCL",
  "20041": "La Banque Postale",
  "30066": "CIC",
  "10096": "CIC",
  "10278": "Crédit Mutuel",
  "15589": "Crédit Mutuel de Bretagne",
  "15629": "Crédit Mutuel",
  "40618": "BoursoBank",
  "14518": "Fortuneo",
  "30438": "ING",
  "30056": "HSBC",
  "14690": "Monabanq",
  "16218": "BforBank",
  "12548": "AXA Banque",
  "30076": "Crédit du Nord",
  "42559": "Crédit Coopératif",
  "16958": "Qonto",
  "17418": "Shine",
  "16598": "Nickel",
  "18370": "Orange Bank",
  "40978": "Banque Palatine",
};

function bankFromCode(code: string): string | null {
  if (BANK_CODES[code]) return BANK_CODES[code];
  // Regional networks: Crédit Agricole codes end in 6, Caisse d'Épargne in 5, Banque Populaire in 7.
  if (/^1\d{3}6$/.test(code)) return "Crédit Agricole";
  if (/^1\d{3}5$/.test(code)) return "Caisse d'Épargne";
  if (/^1\d{3}7$/.test(code)) return "Banque Populaire";
  return null;
}

function detectBank(text: string, iban: string | null): string | null {
  const code = iban?.replace(/\s+/g, "").slice(4, 9) ?? /\brib\s*:?\s*(\d{5})\s/.exec(text)?.[1];
  const fromCode = code ? bankFromCode(code) : null;
  if (fromCode) return fromCode;

  let best: {name: string; index: number} | null = null;
  for (const [name, re] of BANKS) {
    const match = re.exec(text);
    if (match && (!best || match.index < best.index)) best = {name, index: match.index};
  }
  return best?.name ?? null;
}

function detectIban(text: string): string | null {
  const match = /\bFR\d{2}(?:\s?[0-9A-Z]{4}){5}\s?[0-9A-Z]{3}\b/.exec(text.toUpperCase().replace(/\s+/g, " "));
  return match ? match[0].replace(/\s+/g, "").replace(/(.{4})/g, "$1 ").trim() : null;
}

/**
 * @param fallbackDate ISO date used to guess the year when the statement
 *   prints dates without one and no full date anywhere (the upload date).
 */
export function parseStatement(pages: PdfPageText[], fallbackDate: string): ParsedStatement {
  const warnings: string[] = [];
  const lines = pages.flatMap(buildLines);
  const fullText = normalizeText(lines.map((l) => l.text).join("\n"));
  const rawText = pages.flatMap((p) => p.items.map((i) => i.str)).join(" ");
  // French statements write decimals with a comma; then "14.09" is a date, not an amount.
  const commaDecimals =
    lines.flatMap((l) => l.segments).filter((seg) => /^[+-]?\d{1,3}(?:[ .\u00a0\u202f]?\d{3})*,\d{2}\b/.test(seg.text)).length >= 2;
  const amountOf = (text: string) => parseAmount(text, commaDecimals);

  const iban = detectIban(rawText);

  // ── Period & reference date for years ──
  const fullDates: number[] = [];
  let periodStart: string | null = null;
  let periodEnd: string | null = null;
  {
    const period = new RegExp(
      `\\b(?:du|periode du|de)\\s+(\\d{1,2}[/.\\-]\\d{1,2}[/.\\-]\\d{2,4}|\\d{1,2}\\s+(?:${MONTH_NAME})\\.?\\s+\\d{4})\\s+(?:au|a)\\s+(\\d{1,2}[/.\\-]\\d{1,2}[/.\\-]\\d{2,4}|\\d{1,2}\\s+(?:${MONTH_NAME})\\.?\\s+\\d{4})`,
    ).exec(fullText);
    const toIso = (raw: string) => {
      FULL_DATE.lastIndex = 0;
      const m = FULL_DATE.exec(raw);
      const d = m && buildDate(m[1], m[2], m[3], m[4], m[5]);
      return d && d.year ? isoDate(d.year, d.month, d.day) : null;
    };
    if (period) {
      periodStart = toIso(period[1]);
      periodEnd = toIso(period[2]);
    }
    FULL_DATE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = FULL_DATE.exec(fullText))) {
      const d = buildDate(m[1], m[2], m[3], m[4], m[5]);
      if (d?.year && d.year > 1990 && d.year < 2100) fullDates.push(toTime(isoDate(d.year, d.month, d.day)));
    }
  }
  // Refined below with the date of the closing balance, once the lines are read.
  let referenceTime = periodEnd
    ? toTime(periodEnd)
    : fullDates.length
      ? Math.max(...fullDates)
      : toTime(fallbackDate.slice(0, 10));

  const resolveDate = (d: PartialDate): string => {
    if (d.year) return isoDate(d.year, d.month, d.day);
    const refYear = new Date(referenceTime).getUTCFullYear();
    let year = refYear;
    // A date well after the end of the period belongs to the previous year (Dec. on a Jan. statement).
    if (toTime(isoDate(year, d.month, d.day)) > referenceTime + 45 * 86_400_000) year -= 1;
    return isoDate(year, d.month, d.day);
  };

  // ── Walk the lines ──
  // A statement may hold several accounts (compte de dépôt, PEA, livret…): each one is a
  // section that opens on its opening balance and closes on its closing balance.
  let columns: Column[] | null = null;
  const sections: Section[] = [];
  let section: Section | null = null; // the open one
  let lastTitle: string | null = null;
  let current: Pending | null = null;

  const openSection = (opening: number | null, openingDate: string | null): Section => {
    const created: Section = {
      name: lastTitle,
      opening,
      openingDate,
      closing: null,
      closingDate: null,
      totalDebit: null,
      totalCredit: null,
      pending: [],
    };
    sections.push(created);
    return created;
  };

  const itemsByPage = new Map(pages.map((p) => [p.page, explodeItems(p.items)]));

  for (const line of lines) {
    // Header line? Columns stay valid across pages until a new header is found.
    const lineItems = (itemsByPage.get(line.page) ?? []).filter(
      (i) => Math.abs(i.y - line.y) <= Math.max(2, i.fontSize * 0.45),
    );
    const hasAmountSegment = line.segments.some((s) => amountOf(s.text));
    if (!hasAmountSegment) {
      const detected = detectColumns(lineItems);
      if (detected) {
        columns = detected;
        current = null;
        continue;
      }
    }

    // Trailing amounts, after dropping end-of-line decorations such as the
    // check boxes (☐, drawn with a symbol font) of Crédit Agricole statements.
    const segments = [...line.segments];
    while (segments.length > 1 && /^[^\p{L}\p{N}]{1,2}$|^[^\p{N}]$/u.test(segments[segments.length - 1].text)) segments.pop();
    if (segments.length > 1) {
      // The box can also sit close enough to be merged with the amount: "150,00 ¨".
      const last = segments[segments.length - 1];
      const text = last.text.replace(/\s+[^\p{L}\p{N}+\-€)]{1,2}$/u, "");
      if (text !== last.text) segments[segments.length - 1] = {...last, text};
    }
    const amounts: Amount[] = [];
    while (segments.length > 1 && amounts.length < 3) {
      const last = segments[segments.length - 1];
      const parsed = amountOf(last.text);
      if (!parsed) break;
      amounts.unshift({...parsed, x: last.x, xEnd: last.xEnd});
      segments.pop();
    }

    // Leading date(s).
    let first = segments[0] ? normalizeText(segments[0].text) : "";
    const dates: PartialDate[] = [];
    let labelX = segments[0]?.x ?? 0;
    let firstRaw = segments[0]?.text ?? "";
    while (dates.length < 2 && segments.length) {
      const read = readLeadingDate(first);
      if (!read) break;
      dates.push(read.date);
      // Drop the date from the raw text too (same length once accents are stripped).
      firstRaw = firstRaw.slice(read.length).trim();
      first = first.slice(read.length).trim();
      if (!first) {
        segments.shift();
        first = segments[0] ? normalizeText(segments[0].text) : "";
        firstRaw = segments[0]?.text ?? "";
        labelX = segments[0]?.x ?? labelX;
      } else {
        segments[0] = {...segments[0], text: firstRaw};
      }
    }

    // A date alone in a later column is the value date.
    let valueDate: PartialDate | null = dates[1] ?? null;
    // (Only when no value date came first: "Carte X1455 Carrefour  07/08" keeps its date.)
    const labelSegments = segments.filter((s, index) => {
      if (index === 0 || dates.length >= 2) return true;
      const read = readLeadingDate(normalizeText(s.text));
      if (read && read.length >= normalizeText(s.text).length) {
        valueDate ??= read.date;
        return false;
      }
      return true;
    });
    const label = labelSegments.map((s) => s.text).join(" ").replace(/\s+/g, " ").trim();
    const normLabel = normalizeText(label);
    const normLine = normalizeText(line.text);

    // Balances and totals (whether or not the line starts with a date).
    // ("\b…\b": a "PRLV TotalEnergies" line is an operation, not a total.)
    if (amounts.length && /\bsolde\b|\btota(l|ux)\b/.test(normLine)) {
      current = null;
      if (INTERMEDIATE.test(normLine)) continue;
      const signed = (a: Amount) => {
        const col = columns ? nearestColumn(a, columns) : null;
        if (a.sign) return a.value * a.sign;
        if (col?.kind === "debit" || /debiteur|\bdb\b|negatif/.test(normLine)) return -a.value;
        return a.value;
      };
      if (/\bsolde\b/.test(normLine) && !TOTAL.test(normLine.replace(/solde/g, ""))) {
        const value = round2(signed(amounts[amounts.length - 1]));
        // "Solde créditeur au 05.08.2026": the date bounds the period.
        FULL_DATE.lastIndex = 0;
        const dated = FULL_DATE.exec(normLine);
        const day = dated && buildDate(dated[1], dated[2], dated[3], dated[4], dated[5]);
        const iso = day?.year ? isoDate(day.year, day.month, day.day) : null;
        const close = (target: Section) => {
          target.closing = value;
          target.closingDate = iso;
          section = null;
        };
        if (CLOSING.test(normLine)) {
          if (section) close(section);
        } else if (OPENING.test(normLine) || !section) {
          section = openSection(value, iso);
        } else if (section.pending.length === 0) {
          // Balances listed before any operation (account summary): the last one opens the section.
          section.opening = value;
          section.openingDate = iso;
          section.name = lastTitle;
        } else {
          close(section);
        }
      } else if (TOTAL.test(normLine)) {
        let debit: number | null = null;
        let credit: number | null = null;
        for (const a of amounts) {
          const col = columns ? nearestColumn(a, columns) : null;
          if (col?.kind === "debit") debit = a.value;
          else if (col?.kind === "credit") credit = a.value;
        }
        if (!columns && amounts.length === 2) [debit, credit] = [amounts[0].value, amounts[1].value];
        const target = section ?? sections[sections.length - 1];
        if (target && debit !== null) target.totalDebit = debit;
        if (target && credit !== null) target.totalCredit = credit;
      }
      continue;
    }

    if (dates.length && label && (amounts.length || !NOISE.test(normLabel))) {
      // New operation.
      const tx: Pending["tx"] = {
        date: dates[0],
        valueDate,
        label,
        debit: null,
        credit: null,
        balanceAfter: null,
        uncertain: false,
        page: line.page,
      };
      current = {tx, labelX, y: line.y, fontSize: line.fontSize, continuations: 0, hasAmount: false};
      section ??= openSection(null, null);
      section.pending.push(current);
      if (amounts.length) current.hasAmount = applyAmounts(current, amounts, columns);
      continue;
    }

    // Continuation of the current label, or its amount printed on a later line. Stops at
    // page footers ("suite >>>", legal notice in a smaller font).
    if (current && !dates.length) {
      const gap = current.y - line.y;
      const close = line.page === current.tx.page && gap > 0 && gap < current.fontSize * 3.2;
      const aligned = (labelSegments[0]?.x ?? line.segments[0]?.x ?? 0) >= current.labelX - current.fontSize;
      const sameFont = line.fontSize >= current.fontSize * 0.85;
      const heading = GROUP_HEADING.test(normLine);
      if (close && aligned && sameFont && !heading && !NOISE.test(normLine) && current.continuations < 8) {
        if (label) current.tx.label += ` ${label}`;
        if (amounts.length && !current.hasAmount) current.hasAmount = applyAmounts(current, amounts, columns);
        current.y = line.y;
        current.continuations += 1;
        continue;
      }
    }
    current = null;

    // Account heading ("COMPTE DE DEPOT - N° 04222088280", "Compte Courant Postal n° 66 907 11T 020")
    // for the next section.
    if (!amounts.length && ACCOUNT_TITLE.test(normLine) && /\d{6,}/.test(normLine.replace(/\s+/g, "")) && !/\b(iban|bic|rib)\b/.test(normLine)) {
      lastTitle = line.text.replace(/\(suite\)/i, "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (section && section.pending.length === 0) section.name = lastTitle;
    }
  }

  // ── Finalise ──
  let ignored = 0;
  let guessedDirections = 0;
  const closingDates = sections.map((s) => s.closingDate).filter((d): d is string => Boolean(d));
  if (closingDates.length) referenceTime = Math.max(...closingDates.map(toTime));

  const accounts: StatementAccount[] = [];
  const allTimes: number[] = [];
  for (const sec of sections) {
    const kept = sec.pending.filter((p) => p.hasAmount);
    ignored += sec.pending.length - kept.length;
    if (kept.length === 0) continue;

    // Direction from the running balance when no column said it.
    let previousBalance: number | null = sec.opening;
    for (const p of kept) {
      const tx = p.tx;
      if (tx.uncertain && tx.balanceAfter !== null && previousBalance !== null) {
        const amount = tx.debit ?? tx.credit ?? 0;
        const delta = round2(tx.balanceAfter - previousBalance);
        if (Math.abs(Math.abs(delta) - amount) < 0.011) {
          tx.debit = delta < 0 ? amount : null;
          tx.credit = delta < 0 ? null : amount;
          tx.uncertain = false;
        }
      }
      if (tx.balanceAfter !== null) previousBalance = tx.balanceAfter;
      else if (previousBalance !== null) previousBalance = round2(previousBalance + (tx.credit ?? 0) - (tx.debit ?? 0));
    }

    const transactions: StatementTransaction[] = kept.map(({tx}) => {
      if (tx.uncertain) guessedDirections += 1;
      return {
        ...tx,
        label: tx.label.replace(/\s*suite\s*>+\s*$/i, "").replace(/\s+/g, " ").trim(),
        date: resolveDate(tx.date),
        valueDate: tx.valueDate ? resolveDate(tx.valueDate) : null,
      };
    });
    // Chronological order (stable): some banks group operations by type (Caisse d'Épargne lists
    // every credit first), which would make the running balance meaningless.
    transactions.sort((a, b) => a.date.localeCompare(b.date));
    allTimes.push(...transactions.map((t) => toTime(t.date)));

    let openingBalance = sec.opening;
    let closingBalance = sec.closing;
    let openingBalanceDeduced = false;
    // Opening balance from the first running balance, or from the closing balance.
    if (openingBalance === null && transactions[0]?.balanceAfter != null) {
      const t = transactions[0];
      openingBalance = round2((t.balanceAfter ?? 0) - (t.credit ?? 0) + (t.debit ?? 0));
      openingBalanceDeduced = true;
    }
    if (closingBalance === null) {
      const last = [...transactions].reverse().find((t) => t.balanceAfter !== null);
      if (last) closingBalance = last.balanceAfter;
    }
    if (openingBalance === null && closingBalance !== null) {
      const net = transactions.reduce((s, t) => s + (t.credit ?? 0) - (t.debit ?? 0), 0);
      openingBalance = round2(closingBalance - net);
      openingBalanceDeduced = true;
    }

    accounts.push({
      name: sec.name ?? (accounts.length ? `Compte ${accounts.length + 1}` : "Compte"),
      openingBalance,
      openingBalanceDeduced,
      closingBalance,
      declaredTotalDebit: sec.totalDebit,
      declaredTotalCredit: sec.totalCredit,
      transactions,
    });
  }
  if (ignored) warnings.push(`${ignored} ligne(s) datée(s) sans montant ignorée(s).`);

  if (allTimes.length) {
    // The dates of the opening and closing balances are the statement's own period. Without
    // them, a "du … au …" is kept only if the operations fall in it: it may come from a label
    // (e.g. a Pajemploi period).
    const openingDates = sections.filter((s) => s.pending.some((p) => p.hasAmount)).map((s) => s.openingDate);
    const datedOpenings = openingDates.filter((d): d is string => Boolean(d));
    if (datedOpenings.length && closingDates.length) {
      periodStart = new Date(Math.min(...datedOpenings.map(toTime))).toISOString().slice(0, 10);
      periodEnd = new Date(Math.max(...closingDates.map(toTime))).toISOString().slice(0, 10);
    } else if (periodStart && periodEnd) {
      const from = toTime(periodStart) - 10 * 86_400_000;
      const to = toTime(periodEnd) + 10 * 86_400_000;
      if (allTimes.filter((t) => t < from || t > to).length > allTimes.length * 0.2) {
        periodStart = null;
        periodEnd = null;
      }
    }
    periodStart ??= datedOpenings[0] ?? new Date(Math.min(...allTimes)).toISOString().slice(0, 10);
    periodEnd ??= closingDates[closingDates.length - 1] ?? new Date(Math.max(...allTimes)).toISOString().slice(0, 10);
  }

  if (!columns) {
    warnings.push("En-têtes « Débit / Crédit » non trouvés : le sens des opérations a été déduit des signes, du solde ou du libellé.");
  }
  if (guessedDirections) {
    warnings.push(`${guessedDirections} opération(s) dont le sens (débit/crédit) a été deviné : à vérifier (colonne « À vérifier »).`);
  }
  if (accounts.length > 1) {
    warnings.push(`Ce relevé contient ${accounts.length} comptes : chacun a ses soldes et ses contrôles dans la synthèse.`);
  }
  for (const account of accounts) {
    const prefix = accounts.length > 1 ? `${account.name} : ` : "";
    if (account.openingBalance === null) {
      warnings.push(`${prefix}solde initial non trouvé, saisissez-le dans la synthèse pour obtenir le solde courant.`);
    } else if (account.openingBalanceDeduced) {
      warnings.push(`${prefix}solde initial non imprimé, il a été déduit du solde final ou du premier solde courant.`);
    }
  }

  return {
    bank: detectBank(fullText, iban),
    iban,
    periodStart,
    periodEnd,
    accounts,
    warnings,
    pageCount: pages.length,
  };
}

/** Sets the operation's amount and direction; false when the line held only a balance. */
function applyAmounts(current: Pending, amounts: Amount[], columns: Column[] | null): boolean {
  const tx = current.tx;
  let operation: {value: number; side: "debit" | "credit" | null} | null = null;

  if (columns) {
    for (const amount of amounts) {
      const col = nearestColumn(amount, columns);
      if (col?.kind === "balance") {
        tx.balanceAfter = round2(amount.value * (amount.sign || 1));
      } else if (!operation) {
        const side =
          col?.kind === "debit"
            ? "debit"
            : col?.kind === "credit"
              ? "credit"
              : amount.sign
                ? amount.sign < 0
                  ? "debit"
                  : "credit"
                : "credit"; // unsigned amount in a "Montant" column
        operation = {value: amount.value, side};
      }
    }
  } else {
    const [op, balance] = amounts;
    if (amounts.length >= 2) tx.balanceAfter = round2(balance.value * (balance.sign || 1));
    operation = {value: op.value, side: op.sign ? (op.sign < 0 ? "debit" : "credit") : null};
  }

  if (!operation) return false;
  let side = operation.side;
  if (!side) {
    side = looksLikeCredit(tx.label) ? "credit" : "debit";
    tx.uncertain = true;
  }
  if (side === "debit") tx.debit = operation.value;
  else tx.credit = operation.value;
  return true;
}
