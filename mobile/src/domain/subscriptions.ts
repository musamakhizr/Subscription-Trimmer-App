import type { Category } from './categories';
import { addDays, addMonths, daysBetween, type Day } from './dates';

export type Cycle = 'week' | 'month' | 'year';

export type Subscription = {
  id: number;
  name: string;
  /** Whole rupees for one cycle. */
  price: number;
  cycle: Cycle;
  category: Category;
  /** Any day on which it was or will be charged. The other days follow from it. */
  chargedOn: Day;
  lastUsed: Day | null;
  cancelledOn: Day | null;
};

export type NewSubscription = Omit<Subscription, 'id' | 'cancelledOn'>;

/** Not used for longer than this: worth a question. */
export const UNUSED_AFTER_DAYS = 30;

const CYCLES_PER_YEAR: Record<Cycle, number> = { week: 52, month: 12, year: 1 };

export function yearlyCost(subscription: Pick<Subscription, 'price' | 'cycle'>): number {
  return subscription.price * CYCLES_PER_YEAR[subscription.cycle];
}

export function isUnused(subscription: Pick<Subscription, 'lastUsed'>, today: Day): boolean {
  return subscription.lastUsed === null || daysBetween(subscription.lastUsed, today) > UNUSED_AFTER_DAYS;
}

/** The first charge on or after `today`. Always counted from the first day, so the 31st comes back after February. */
export function nextCharge(subscription: Pick<Subscription, 'chargedOn' | 'cycle'>, today: Day): Day {
  const { chargedOn, cycle } = subscription;
  const passed = daysBetween(chargedOn, today);
  if (cycle === 'week') return addDays(chargedOn, passed > 0 ? Math.ceil(passed / 7) * 7 : 0);
  const months = cycle === 'year' ? 12 : 1;
  // Start a little too early, then step forward to the right one.
  let count = Math.max(0, Math.floor(passed / 31 / months) - 1);
  while (addMonths(chargedOn, count * months) < today) count++;
  return addMonths(chargedOn, count * months);
}

export type Summary = { perMonth: number; perYear: number; unused: number; unusedPerYear: number; savedPerYear: number };

export function summarize(subscriptions: Subscription[], today: Day): Summary {
  const active = subscriptions.filter((item) => !item.cancelledOn);
  const unused = active.filter((item) => isUnused(item, today));
  const perYear = sumPerYear(active);
  return {
    perMonth: Math.round(perYear / 12),
    perYear,
    unused: unused.length,
    unusedPerYear: sumPerYear(unused),
    savedPerYear: sumPerYear(subscriptions.filter((item) => item.cancelledOn)),
  };
}

function sumPerYear(subscriptions: Subscription[]): number {
  return subscriptions.reduce((sum, item) => sum + yearlyCost(item), 0);
}

/** Unused ones first, then the next charge first. */
export function sortForReview(subscriptions: Subscription[], today: Day): Subscription[] {
  return subscriptions
    .filter((item) => !item.cancelledOn)
    .map((item) => ({ item, unused: isUnused(item, today), next: nextCharge(item, today) }))
    .sort((a, b) => Number(b.unused) - Number(a.unused) || a.next.localeCompare(b.next) || a.item.id - b.item.id)
    .map(({ item }) => item);
}

/** "today", "yesterday" or "12 days ago". */
export function describeLastUse(lastUsed: Day | null, today: Day): string {
  if (!lastUsed) return 'Never used';
  const days = daysBetween(lastUsed, today);
  if (days <= 0) return 'Used today';
  return days === 1 ? 'Used yesterday' : `Used ${days} days ago`;
}
