/** A calendar day such as "2027-01-04". Text in this form sorts in the right order. */
export type Day = string;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MS_PER_DAY = 86_400_000;

const pad = (value: number) => String(value).padStart(2, '0');

/** The day on the calendar of this phone. */
export function toDay(date: Date): Day {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Counting in UTC keeps every day 24 hours long, also when the clocks change.
function toUtc(day: Day): number {
  const [year, month, date] = day.split('-').map(Number);
  return Date.UTC(year!, month! - 1, date!);
}

function fromUtc(time: number): Day {
  return new Date(time).toISOString().slice(0, 10);
}

export function addDays(day: Day, days: number): Day {
  return fromUtc(toUtc(day) + days * MS_PER_DAY);
}

/** 31 January plus one month is the last day of February. */
export function addMonths(day: Day, months: number): Day {
  const [year, month, date] = day.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year!, month! + months, 0)).getUTCDate();
  return fromUtc(Date.UTC(year!, month! - 1 + months, Math.min(date!, lastDay)));
}

/** Days from `from` to `to`. Below zero when `to` is earlier. */
export function daysBetween(from: Day, to: Day): number {
  return Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);
}

/** "2027-01-04" becomes "4 Jan 2027". */
export function formatDay(day: Day): string {
  const [year, month, date] = day.split('-').map(Number);
  return `${date} ${MONTHS[month! - 1]!.slice(0, 3)} ${year}`;
}

/** The month of a day, such as "2027-01". */
export function monthOf(day: Day): string {
  return day.slice(0, 7);
}

/** "2027-01" becomes "January 2027". */
export function formatMonth(month: string): string {
  const [year, number] = month.split('-').map(Number);
  return `${MONTHS[number! - 1]} ${year}`;
}
