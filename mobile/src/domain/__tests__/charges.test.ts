import { guessCategory } from '../categories';
import { chargesBetween, costByCategory, describeWait, nextMonths, savedSoFar, sumOf } from '../charges';
import type { Subscription } from '../subscriptions';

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

test('lists every charge between two days, both included', () => {
  const gym = item();
  const weekly = item({ cycle: 'week', chargedOn: '2027-01-03', price: 200 });
  const charges = chargesBetween([gym, weekly, item({ cancelledOn: TODAY })], TODAY, '2027-01-24');
  expect(charges.map(({ item: { name: _, id: of }, day }) => [of, day])).toEqual([
    [weekly.id, '2027-01-10'],
    [gym.id, '2027-01-15'],
    [weekly.id, '2027-01-17'],
    [weekly.id, '2027-01-24'],
  ]);
  expect(sumOf(charges)).toBe(1600);
});

test('a charge on the 31st stays in its own month', () => {
  expect(chargesBetween([item({ chargedOn: '2026-12-31' })], '2027-01-01', '2027-04-30').map(({ day }) => day)).toEqual([
    '2027-01-31',
    '2027-02-28',
    '2027-03-31',
    '2027-04-30',
  ]);
});

test('the next months show when a yearly charge comes', () => {
  const list = [item(), item({ cycle: 'year', price: 4800, chargedOn: '2026-03-05' })];
  expect(nextMonths(list, TODAY, 3)).toEqual([
    { month: '2027-02', total: 1000 },
    { month: '2027-03', total: 5800 },
    { month: '2027-04', total: 1000 },
  ]);
});

test('savings count the charges that did not come', () => {
  expect(savedSoFar(item({ cancelledOn: '2026-10-15', chargedOn: '2026-08-15' }), TODAY)).toBe(2000); // November and December
  expect(savedSoFar(item({ cancelledOn: TODAY }), TODAY)).toBe(0);
  expect(savedSoFar(item(), TODAY)).toBe(0);
});

test('sums the month by category, the highest first', () => {
  const list = [item(), item({ category: 'video', price: 2000 }), item({ price: 1200, cycle: 'year' }), item({ category: 'music', cancelledOn: TODAY })];
  expect(costByCategory(list)).toEqual([
    { category: 'video', perMonth: 2000 },
    { category: 'sport', perMonth: 1100 },
  ]);
  expect(costByCategory([])).toEqual([]);
});

test('says how long it is until a day', () => {
  expect(describeWait(TODAY, TODAY)).toBe('Today');
  expect(describeWait('2027-01-11', TODAY)).toBe('Tomorrow');
  expect(describeWait('2027-01-15', TODAY)).toBe('In 5 days');
});

test.each([
  ['Netflix', 'video'],
  ['SPOTIFY', 'music'],
  ['City Gym', 'sport'],
  ['Web address', 'internet'],
  ['PhotoCloud Plus', 'apps'],
  ['News magazine', 'reading'],
  ['Rider club', 'other'],
])('%s belongs to %s', (name, category) => {
  expect(guessCategory(name)).toBe(category);
});
