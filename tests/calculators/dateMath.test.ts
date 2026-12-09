import { describe, it, expect } from 'vitest';
import { toDay, fromDay, ymd, businessDays, addDays, federalHolidays } from '../../src/utils/calculators/dateMath';

const d = (s: string) => toDay(s)!;

describe('date math', () => {
  it('counts days and calendar years, months and days', () => {
    expect(d('2026-12-31') - d('2026-01-01')).toBe(364);
    expect(d('2024-03-01') - d('2024-02-01')).toBe(29); // leap year
    expect(ymd(d('2020-02-29'), d('2026-12-08'))).toEqual({ years: 6, months: 9, days: 9 });
    expect(ymd(d('2026-01-31'), d('2026-03-01'))).toEqual({ years: 0, months: 1, days: 1 });
    expect(toDay('2026-02-30')).toBeNull();
  });

  it('places US federal holidays on the right observed dates', () => {
    const names = (y: number) => Object.fromEntries(federalHolidays(y).map((h) => [h.name, fromDay(h.day)]));
    const h26 = names(2026);
    expect(h26['Thanksgiving Day']).toBe('2026-11-26');
    expect(h26['Memorial Day']).toBe('2026-05-25');
    expect(h26['Martin Luther King Jr. Day']).toBe('2026-01-19');
    expect(h26['Independence Day']).toBe('2026-07-03'); // July 4, 2026 is a Saturday
    expect(names(2027)['Christmas Day']).toBe('2027-12-24'); // Saturday, observed Friday
    expect(names(2023)['New Year\'s Day']).toBe('2023-01-02'); // Sunday, observed Monday
    expect(names(2020)['Juneteenth']).toBeUndefined();
  });

  it('counts business days with and without holidays', () => {
    // Mon 2026-11-23 to Mon 2026-11-30: Tue, Wed, Thu (Thanksgiving), Fri, Mon = 5 weekdays, 4 without Thanksgiving
    expect(businessDays(d('2026-11-23'), d('2026-11-30')).count).toBe(5);
    expect(businessDays(d('2026-11-23'), d('2026-11-30'), { skipHolidays: true })).toEqual({ count: 4, holidaysSkipped: 1 });
    expect(businessDays(d('2026-11-23'), d('2026-11-30'), { includeStart: true }).count).toBe(6);
  });

  it('adds calendar and business days', () => {
    expect(fromDay(addDays(d('2026-12-08'), 90))).toBe('2027-03-08');
    expect(fromDay(addDays(d('2026-12-08'), -30))).toBe('2026-11-08');
    // 10 business days after Tue 2026-12-22, skipping Christmas (Fri 12/25) and New Year's Day (Fri 1/1/2027)
    expect(fromDay(addDays(d('2026-12-22'), 10, true, true))).toBe('2027-01-07');
    expect(fromDay(addDays(d('2026-12-22'), 10, true, false))).toBe('2027-01-05');
  });
});
