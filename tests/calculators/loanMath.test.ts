import { describe, it, expect } from 'vitest';
import { monthlyPayment, amortize, yearlyTotals, scheduleCsv } from '../../src/utils/calculators/loanMath';

describe('loan math', () => {
  it('matches the standard payment formula (known reference values)', () => {
    // $280,000 at 6.5% for 30 years: $1,769.79 (standard amortization tables)
    expect(monthlyPayment(280000, 6.5, 360)).toBeCloseTo(1769.79, 2);
    // $200,000 at 5% for 15 years: $1,581.59
    expect(monthlyPayment(200000, 5, 180)).toBeCloseTo(1581.59, 2);
    // 0% loan divides evenly
    expect(monthlyPayment(12000, 0, 60)).toBe(200);
    expect(monthlyPayment(0, 6, 360)).toBe(0);
  });

  it('amortizes to exactly zero and total interest equals payments minus principal', () => {
    const a = amortize({ principal: 280000, annualRatePct: 6.5, months: 360 });
    expect(a.months).toBe(360);
    expect(a.rows[359].balance).toBe(0);
    expect(a.totalInterest).toBeCloseTo(a.scheduledPayment * 360 - 280000, 0);
    // first month: interest = 280000 × 6.5% / 12
    expect(a.rows[0].interest).toBeCloseTo(1516.67, 2);
  });

  it('extra payments shorten the loan and save interest', () => {
    const base = amortize({ principal: 280000, annualRatePct: 6.5, months: 360 });
    const extra = amortize({ principal: 280000, annualRatePct: 6.5, months: 360, extraMonthly: 200 });
    expect(extra.months).toBeLessThan(base.months);
    expect(extra.totalInterest).toBeLessThan(base.totalInterest);
    const lump = amortize({ principal: 100000, annualRatePct: 6, months: 120, lumpSums: [{ month: 1, amount: 100000 }] });
    expect(lump.months).toBe(1);
    expect(lump.rows[0].balance).toBe(0);
  });

  it('yearly totals add up to the loan and the CSV has one row per payment', () => {
    const a = amortize({ principal: 50000, annualRatePct: 7, months: 60, extraMonthly: 100 });
    const y = yearlyTotals(a.rows);
    expect(y.reduce((s, r) => s + r.principal, 0)).toBeCloseTo(50000, 2);
    expect(y[y.length - 1].balance).toBe(0);
    expect(scheduleCsv(a.rows).split('\n')).toHaveLength(a.months + 1);
  });
});
