import { exampleStatement, findRecurring, readStatement, shopKey, type Payment } from '../statement';

const pay = (day: string, amount: number, name = 'Videobox'): Payment => ({ day, name, amount });

test.each([
  ['2026-10-03, VIDEOBOX.PK 8291, 950.00', { day: '2026-10-03', name: 'VIDEOBOX.PK 8291', amount: 950 }],
  ['03/10/2026\tVideobox\tRs 1,100', { day: '2026-10-03', name: 'Videobox', amount: 1100 }],
  ['3 Oct 2026  City Gym  3,500.00  45,310.55', { day: '2026-10-03', name: 'City Gym', amount: 3500 }],
  ['03-Oct-26;City Gym;-3500', { day: '2026-10-03', name: 'City Gym', amount: 3500 }],
  ['"2026-10-03","City Gym","3,500.00"', { day: '2026-10-03', name: 'City Gym', amount: 3500 }],
  ['2026-10-03,City Gym 8291,950.00', { day: '2026-10-03', name: 'City Gym 8291', amount: 950 }],
  ['2026-10-03,"City Gym",3500.00,,45310.55', { day: '2026-10-03', name: 'City Gym', amount: 3500 }],
  ['3 October 2026 City Gym 82 3,500.00 45,310.55', { day: '2026-10-03', name: 'City Gym 82', amount: 3500 }],
  ['2026-10-03 | City Gym | 0.00 | 3500 | 45310', { day: '2026-10-03', name: 'City Gym', amount: 3500 }],
  ['2026-10-03 City Gym PKR 3500', { day: '2026-10-03', name: 'City Gym', amount: 3500 }],
])('reads %j', (line, expected) => {
  expect(readStatement(line)).toEqual([expected]);
});

test.each(['', 'Date, Name, Amount', '2026-02-31, Gym, 500', '2026-13-01, Gym, 500', '2026-10-03, Salary, 90000', '2026-10-03, Gym', '2026-10-03, 500'])(
  'leaves out %j',
  (line) => {
    expect(readStatement(line)).toEqual([]);
  },
);

test('numbers in a name do not make another shop', () => {
  expect(shopKey('NETFLIX.COM 8291')).toBe(shopKey('Netflix.com 1177'));
  expect(shopKey('جم کلب')).toBe('جم کلب');
});

test('finds a monthly charge, with the newest price', () => {
  expect(findRecurring([pay('2026-12-03', 1100), pay('2026-10-03', 950), pay('2026-11-03', 950)])).toEqual([
    { name: 'Videobox', amount: 1100, cycle: 'month', lastDay: '2026-12-03', times: 3 },
  ]);
});

test('finds weekly and yearly charges', () => {
  const weekly = ['2026-12-01', '2026-12-08', '2026-12-15'].map((day) => pay(day, 300));
  expect(findRecurring(weekly)[0]?.cycle).toBe('week');
  expect(findRecurring(weekly.slice(1))).toEqual([]); // two times in a week is too little
  expect(findRecurring([pay('2025-12-10', 9000), pay('2026-12-10', 9000)])[0]?.cycle).toBe('year');
});

test('normal shopping is not a subscription', () => {
  expect(findRecurring([pay('2026-10-03', 3000), pay('2026-11-03', 2500)])).toEqual([]); // two amounts that differ
  expect(findRecurring([pay('2026-10-03', 4310), pay('2026-11-03', 1200), pay('2026-12-03', 900)])).toEqual([]); // very different
  expect(findRecurring([pay('2026-10-03', 500), pay('2026-10-20', 500), pay('2026-12-03', 500)])).toEqual([]); // no rhythm
  expect(findRecurring([pay('2026-10-03', 500)])).toEqual([]);
});

test('a charge that has stopped is left out', () => {
  const stopped = [pay('2026-07-03', 950), pay('2026-08-03', 950)];
  expect(findRecurring([...stopped, pay('2026-12-20', 70, 'Tea house')])).toEqual([]);
});

test.each(['2026-12-27', '2027-03-31', '2028-02-29'])('the example has two regular charges on %s', (today) => {
  const found = findRecurring(readStatement(exampleStatement(today)));
  expect(found.map(({ name, amount }) => [name, amount])).toEqual([
    ['Videobox.pk', 1100],
    ['PhotoCloud Plus', 420],
  ]);
});
