/** One operation read from a bank statement. Amounts are positive; the side says the direction. */
export type StatementTransaction = {
  /** ISO date (yyyy-mm-dd) of the operation. */
  date: string;
  /** ISO value date, when the statement prints one. */
  valueDate: string | null;
  label: string;
  debit: number | null;
  credit: number | null;
  /** Running balance printed on the statement after this operation, if any. */
  balanceAfter: number | null;
  /** True when the direction (débit / crédit) had to be guessed from the label. */
  uncertain: boolean;
  page: number;
};

/** One account of a statement: a statement may hold several (compte de dépôt + PEA…). */
export type StatementAccount = {
  /** Heading printed above the account's operations ("Compte de dépôt - N° 0422…"), or "Compte". */
  name: string;
  /** Opening balance printed on the statement (negative = débiteur). */
  openingBalance: number | null;
  /** True when the opening balance was not printed and had to be deduced. */
  openingBalanceDeduced: boolean;
  /** Closing balance printed on the statement. */
  closingBalance: number | null;
  /** Totals printed on the statement, used as a control in the workbook. */
  declaredTotalDebit: number | null;
  declaredTotalCredit: number | null;
  transactions: StatementTransaction[];
};

export type ParsedStatement = {
  bank: string | null;
  iban: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  /** Accounts with at least one operation, in statement order. */
  accounts: StatementAccount[];
  warnings: string[];
  pageCount: number;
};

/** A piece of text on a PDF page, in PDF user space (origin bottom-left). */
export type PdfTextItem = {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
};

export type PdfPageText = {
  page: number;
  items: PdfTextItem[];
};

export class StatementParseError extends Error {}
