import { addDays, addMonths, daysBetween, type Day } from './dates';
import type { Cycle } from './subscriptions';

export type Payment = { day: Day; name: string; amount: number };
export type FoundCharge = { name: string; amount: number; cycle: Cycle; lastDay: Day; times: number };

const MONTH_NAMES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const YEAR_FIRST = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/;
const DAY_FIRST = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?!\d)/;
const WITH_NAME = /^(\d{1,2})[- ]([a-z]{3})[a-z]*[- ,]+(\d{4}|\d{2})(?!\d)/i;

const NUMBER = String.raw`\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?`;
const AMOUNT = new RegExp(String.raw`^[-+]?\s*(?:rs\.?|pkr)?\s*-?(${NUMBER})$`, 'i');
/** Columns end at a tab, ";", "|", two spaces or a comma, but not at the comma inside "3,500". */
const COLUMN_END = /\t|;|\||\s{2,}|(?<!(?<!\d)\d{1,3}(?:,\d{3})*),|,(?!\d{3}(?!\d))/;
/** Money that came in is not a cost. */
const MONEY_IN = /\b(cr|credit|refund|salary|deposit)\b/i;

/**
 * Reads lines copied from a bank statement: a date, a name and an amount.
 * Lines that do not look like this are left out. When a balance follows, the first amount counts.
 */
export function readStatement(text: string): Payment[] {
  const payments: Payment[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/"\s*,|,\s*"/g, '\t').replace(/"/g, '').trim();
    const date = readDate(line);
    if (!date || MONEY_IN.test(line)) continue;
    const rest = line.slice(date.length).replace(/^[\s,;|]+/, '');
    const cost = readColumns(rest) ?? readWords(rest);
    if (cost) payments.push({ day: date.day, ...cost });
  }
  return payments;
}

type Cost = { name: string; amount: number };

/** "City Gym, 3,500.00, 45,310.55": the last columns are amounts, the ones before are the name. */
function readColumns(rest: string): Cost | null {
  const columns = rest.split(COLUMN_END).map((column) => column.trim()).filter(Boolean);
  let firstAmount = columns.length;
  while (firstAmount > 0 && AMOUNT.test(columns[firstAmount - 1]!)) firstAmount--;
  return toCost(columns.slice(0, firstAmount), columns.slice(firstAmount));
}

/** The same with single spaces. "Gym 82 3,500.00 45,310.55": only numbers with cents can stand before the last one. */
function readWords(rest: string): Cost | null {
  const words = rest.split(/\s+/);
  let firstAmount = words.length;
  while (firstAmount > 0 && AMOUNT.test(words[firstAmount - 1]!) && (firstAmount === words.length || /\.\d\d$/.test(words[firstAmount - 1]!))) {
    firstAmount--;
  }
  const name = words.slice(0, firstAmount);
  if (/^(rs\.?|pkr)$/i.test(name.at(-1) ?? '')) name.pop();
  return toCost(name, words.slice(firstAmount));
}

/** A debit column can be empty or zero, so the first amount above zero counts. */
function toCost(name: string[], amounts: string[]): Cost | null {
  const amount = amounts.map((text) => Math.round(Number(AMOUNT.exec(text)![1]!.replace(/,/g, '')))).find((value) => value > 0);
  return name.length > 0 && amount ? { name: name.join(' '), amount } : null;
}

function readDate(line: string): { day: Day; length: number } | null {
  let match = YEAR_FIRST.exec(line);
  if (match) return toDate(match[1]!, Number(match[2]), match[3]!, match[0].length);
  match = DAY_FIRST.exec(line);
  if (match) return toDate(match[3]!, Number(match[2]), match[1]!, match[0].length);
  match = WITH_NAME.exec(line);
  if (match) return toDate(match[3]!, MONTH_NAMES.indexOf(match[2]!.toLowerCase()) + 1, match[1]!, match[0].length);
  return null;
}

function toDate(year: string, month: number, date: string, length: number): { day: Day; length: number } | null {
  const fullYear = year.length === 2 ? `20${year}` : year;
  const day = `${fullYear}-${String(month).padStart(2, '0')}-${date.padStart(2, '0')}`;
  // 31 February becomes another day when it is counted, and month 13 is not a month at all.
  const exists = month >= 1 && month <= 12 && Number(date) >= 1 && addDays(day, 0) === day;
  return exists ? { day, length } : null;
}

/** "NETFLIX.COM 8291" and "Netflix.com 1177" are the same shop. */
export function shopKey(name: string): string {
  return name
    .toLowerCase()
    .split(/[^\p{L}\p{M}\d]+/u)
    .filter((word) => word && !/\d/.test(word))
    .join(' ');
}

/** The first and last day after a payment on which the next one still counts as regular. */
const CYCLES: { cycle: Cycle; shortest: number; longest: number; atLeast: number }[] = [
  { cycle: 'week', shortest: 6, longest: 8, atLeast: 3 },
  { cycle: 'month', shortest: 26, longest: 35, atLeast: 2 },
  { cycle: 'year', shortest: 355, longest: 375, atLeast: 2 },
];

/** Prices go up. More than this between the lowest and the highest amount is shopping, not a subscription. */
const MOST_PRICE_CHANGE = 1.5;

/** Two payments a month apart can be chance, so they must be the same amount. From three on, the rhythm is enough. */
function amountsFit(amounts: number[]): boolean {
  const change = Math.max(...amounts) / Math.min(...amounts);
  return amounts.length < 3 ? change === 1 : change <= MOST_PRICE_CHANGE;
}

/** Shops that took a similar amount in a regular rhythm, and still do at the end of the statement. */
export function findRecurring(payments: Payment[]): FoundCharge[] {
  const shops = new Map<string, Payment[]>();
  for (const payment of payments) {
    const key = shopKey(payment.name);
    if (key) shops.set(key, [...(shops.get(key) ?? []), payment]);
  }
  const statementEnd = payments.reduce((last, payment) => (payment.day > last ? payment.day : last), '');

  const found: FoundCharge[] = [];
  for (const group of shops.values()) {
    const sorted = [...group].sort((a, b) => a.day.localeCompare(b.day));
    if (!amountsFit(sorted.map((payment) => payment.amount))) continue;

    const gaps = sorted.slice(1).map((payment, index) => daysBetween(sorted[index]!.day, payment.day));
    const rhythm = CYCLES.find(
      ({ shortest, longest, atLeast }) => sorted.length >= atLeast && gaps.every((gap) => gap >= shortest && gap <= longest),
    );
    const last = sorted[sorted.length - 1]!;
    if (!rhythm || daysBetween(last.day, statementEnd) > rhythm.longest) continue;
    found.push({ name: tidyName(last.name), amount: last.amount, cycle: rhythm.cycle, lastDay: last.day, times: sorted.length });
  }
  return found.sort((a, b) => b.amount - a.amount);
}

/** "NETFLIX.COM 8291" becomes "Netflix.com". */
function tidyName(name: string): string {
  const words = name.split(' ').filter((word) => !/\d/.test(word));
  return words.map((word) => (word === word.toUpperCase() ? word.charAt(0) + word.slice(1).toLowerCase() : word)).join(' ') || name;
}

/** Invented lines, to try the search without a real statement. */
export function exampleStatement(today: Day): string {
  const month = (count: number, days = 0) => addDays(addMonths(today, -count), days);
  return [
    `${month(3)}, VIDEOBOX.PK 8291, 950.00`,
    `${month(3, 4)}, Al Madina Store, 4310.00`,
    `${month(2)}, VIDEOBOX.PK 1177, 950.00`,
    `${month(2, 9)}, City Petrol Pump, 3000.00`,
    `${month(2, 11)}, PhotoCloud Plus, 420.00`,
    `${month(1)}, VIDEOBOX.PK 5520, 1100.00`,
    `${month(1, 6)}, Al Madina Store, 2275.00`,
    `${month(1, 11)}, PhotoCloud Plus, 420.00`,
    `${month(1, 13)}, City Petrol Pump, 2500.00`,
  ].join('\n');
}
