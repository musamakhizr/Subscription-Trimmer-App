import { describeLastUse, isUnused, nextCharge, sortForReview, summarize, yearlyCost, type Subscription } from '../subscriptions';

const TODAY = '2027-01-10';
let id = 0;
const item = (change: Partial<Subscription> = {}): Subscription => ({
  id: ++id,
  name: 'City Gym',
  price: 1000,
  cycle: 'month',
  category: 'sport',
  chargedOn: '2026-12-15',
  lastUsed: TODAY,
  cancelledOn: null,
  ...change,
});

test('compares every cycle by its cost in a year', () => {
  expect(yearlyCost({ price: 100, cycle: 'week' })).toBe(5200);
  expect(yearlyCost({ price: 100, cycle: 'month' })).toBe(1200);
  expect(yearlyCost({ price: 100, cycle: 'year' })).toBe(100);
});

test('unused starts after 30 days', () => {
  expect(isUnused({ lastUsed: '2026-12-11' }, TODAY)).toBe(false); // 30 days
  expect(isUnused({ lastUsed: '2026-12-10' }, TODAY)).toBe(true); // 31 days
  expect(isUnused({ lastUsed: null }, TODAY)).toBe(true);
});

test.each([
  ['month', '2026-12-15', '2027-01-15'],
  ['month', '2026-12-10', '2027-01-10'], // today
  ['month', '2026-12-31', '2027-01-31'],
  ['month', '2020-01-05', '2027-02-05'],
  ['month', '2027-03-01', '2027-03-01'], // still to come
  ['week', '2027-01-01', '2027-01-15'],
  ['week', '2027-01-03', '2027-01-10'],
  ['year', '2025-01-09', '2028-01-09'],
  ['year', '2025-06-01', '2027-06-01'],
] as const)('next charge of a %s from %s is %s', (cycle, chargedOn, expected) => {
  expect(nextCharge({ cycle, chargedOn }, TODAY)).toBe(expected);
});

test('a charge on the 31st comes back to the 31st after February', () => {
  expect(nextCharge({ cycle: 'month', chargedOn: '2026-12-31' }, '2027-02-05')).toBe('2027-02-28');
  expect(nextCharge({ cycle: 'month', chargedOn: '2026-12-31' }, '2027-03-05')).toBe('2027-03-31');
});

test('sums what you pay, what is unused and what you saved', () => {
  const list = [item(), item({ price: 500, lastUsed: null }), item({ price: 1200, cycle: 'year' }), item({ price: 300, cancelledOn: TODAY })];
  expect(summarize(list, TODAY)).toEqual({ perMonth: 1600, perYear: 19200, unused: 1, unusedPerYear: 6000, savedPerYear: 3600 });
  expect(summarize([], TODAY)).toEqual({ perMonth: 0, perYear: 0, unused: 0, unusedPerYear: 0, savedPerYear: 0 });
});

test('unused ones come first, then the next charge', () => {
  const late = item({ chargedOn: '2027-02-01' });
  const soon = item({ chargedOn: '2027-01-12' });
  const unused = item({ lastUsed: null, chargedOn: '2027-02-05' });
  const gone = item({ cancelledOn: TODAY });
  expect(sortForReview([late, soon, gone, unused], TODAY)).toEqual([unused, soon, late]);
});

test('says when it was used', () => {
  expect(describeLastUse(null, TODAY)).toBe('Never used');
  expect(describeLastUse(TODAY, TODAY)).toBe('Used today');
  expect(describeLastUse('2027-01-09', TODAY)).toBe('Used yesterday');
  expect(describeLastUse('2026-12-29', TODAY)).toBe('Used 12 days ago');
});
