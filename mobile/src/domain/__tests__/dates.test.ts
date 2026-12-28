import { addDays, addMonths, daysBetween, formatDay, formatMonth, monthOf, toDay } from '../dates';

test('uses the calendar of the phone', () => {
  expect(toDay(new Date(2027, 0, 4, 23, 59))).toBe('2027-01-04');
});

test('counts days over months, years and leap days', () => {
  expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
  expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  expect(daysBetween('2026-12-28', '2027-01-04')).toBe(7);
  expect(daysBetween('2027-01-04', '2026-12-28')).toBe(-7);
});

test('a month later never jumps over a short month', () => {
  expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
  expect(addMonths('2027-01-31', 2)).toBe('2027-03-31');
  expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
  expect(addMonths('2027-01-15', -1)).toBe('2026-12-15');
  expect(addMonths('2028-02-29', 12)).toBe('2029-02-28');
});

test('writes days and months for people', () => {
  expect(formatDay('2027-01-04')).toBe('4 Jan 2027');
  expect(monthOf('2027-01-04')).toBe('2027-01');
  expect(formatMonth('2027-01')).toBe('January 2027');
});
