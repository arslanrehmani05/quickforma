import { describe, it, expect } from 'vitest';
import { convertPay } from '../../src/utils/calculators/payPeriods';

describe('pay period conversion', () => {
  it('converts a salary with the standard 2,080-hour year', () => {
    const r = convertPay({ amount: 52000, unit: 'year', hoursPerWeek: 40, daysPerWeek: 5, unpaidDaysOff: 0 });
    expect(r.unadjusted.hour).toBeCloseTo(25, 6);
    expect(r.unadjusted.day).toBeCloseTo(200, 6);
    expect(r.unadjusted.week).toBeCloseTo(1000, 6);
    expect(r.unadjusted.biweek).toBeCloseTo(2000, 6);
    expect(r.unadjusted.semimonth).toBeCloseTo(52000 / 24, 6);
    expect(r.unadjusted.month).toBeCloseTo(52000 / 12, 6);
    expect(r.hoursPerYear).toBe(2080);
  });
  it('converts an hourly rate to every period', () => {
    const r = convertPay({ amount: 30, unit: 'hour', hoursPerWeek: 40, daysPerWeek: 5, unpaidDaysOff: 0 });
    expect(r.annual).toBe(62400);
    expect(r.unadjusted.month).toBe(5200);
  });
  it('unpaid days off raise the effective rate of a salary and lower the yearly total of an hourly wage', () => {
    const s = convertPay({ amount: 52000, unit: 'year', hoursPerWeek: 40, daysPerWeek: 5, unpaidDaysOff: 20 });
    expect(s.daysWorked).toBe(240);
    expect(s.adjusted.hour).toBeCloseTo(52000 / (240 * 8), 6);
    const h = convertPay({ amount: 25, unit: 'hour', hoursPerWeek: 40, daysPerWeek: 5, unpaidDaysOff: 10 });
    expect(h.adjusted.year).toBe(25 * 250 * 8);
  });
  it('part-time schedules use the hours and days given', () => {
    const r = convertPay({ amount: 20, unit: 'hour', hoursPerWeek: 24, daysPerWeek: 3, unpaidDaysOff: 0 });
    expect(r.annual).toBe(20 * 24 * 52);
    expect(r.unadjusted.day).toBeCloseTo(160, 6);
  });
});
