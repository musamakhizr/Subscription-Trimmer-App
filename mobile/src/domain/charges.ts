import { CATEGORIES, type Category } from './categories';
import { addDays, addMonths, daysBetween, monthOf, type Day } from './dates';
import { nextCharge, yearlyCost, type Subscription } from './subscriptions';

export type Charge = { item: Subscription; day: Day };

function chargeDays(item: Pick<Subscription, 'chargedOn' | 'cycle'>, from: Day, to: Day): Day[] {
  const days: Day[] = [];
  for (let day = nextCharge(item, from); day <= to; day = nextCharge(item, addDays(day, 1))) days.push(day);
  return days;
}

/** All charges of the running subscriptions from one day to another, both included. */
export function chargesBetween(items: Subscription[], from: Day, to: Day): Charge[] {
  return items
    .filter((item) => !item.cancelledOn)
    .flatMap((item) => chargeDays(item, from, to).map((day) => ({ item, day })))
    .sort((a, b) => a.day.localeCompare(b.day) || a.item.id - b.item.id);
}

export function sumOf(charges: Charge[]): number {
  return charges.reduce((sum, { item }) => sum + item.price, 0);
}

/** What will be charged in each of the next whole months. A yearly charge stands out here. */
export function nextMonths(items: Subscription[], today: Day, count: number): { month: string; total: number }[] {
  const first = `${monthOf(today)}-01`;
  return Array.from({ length: count }, (_, index) => {
    const start = addMonths(first, index + 1);
    return { month: monthOf(start), total: sumOf(chargesBetween(items, start, addDays(addMonths(start, 1), -1))) };
  });
}

/** The charges that did not come any more since the day of cancelling. */
export function savedSoFar(item: Subscription, today: Day): number {
  if (!item.cancelledOn) return 0;
  return chargeDays(item, addDays(item.cancelledOn, 1), today).length * item.price;
}

/** The cost in a month for each category in use, the highest first. */
export function costByCategory(items: Subscription[]): { category: Category; perMonth: number }[] {
  const running = items.filter((item) => !item.cancelledOn);
  return CATEGORIES.map((category) => ({
    category,
    perMonth: Math.round(running.filter((item) => item.category === category).reduce((sum, item) => sum + yearlyCost(item), 0) / 12),
  }))
    .filter(({ perMonth }) => perMonth > 0)
    .sort((a, b) => b.perMonth - a.perMonth);
}

export function describeWait(day: Day, today: Day): string {
  const days = daysBetween(today, day);
  if (days === 0) return 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}
