// Loan payoff months. Independent reference: month-by-month amortization simulation (not the closed-form formula used by the code).
import { describe, it, expect } from 'vitest';
import { monthsToPayoff } from '../../src/utils/calculators/loanPayoff';

const simulate = (B: number, apr: number, M: number): number | null => { const i = apr / 1200; let b = B, m = 0; if (B <= 0) return 0; while (b > 1e-9 && m < 5000) { const interest = b * i; if (M <= interest + 1e-12) return null; b = b + interest - M; m++; } return m < 5000 ? m : null; };

describe('monthsToPayoff', () => {
  const cases: [string, number, number, number][] = [['default 15,000 @ 12% / 400', 15000, 12, 400], ['credit card 8,000 @ 22.9% / 300', 8000, 22.9, 300], ['2,500 @ 6% / 150', 2500, 6, 150], ['payment barely above interest', 10000, 12, 101], ['large payment (1 month)', 500, 9, 5000]];
  for (const [name, B, r, M] of cases) it(`${name}: ceil(months) equals the simulation`, () => { const n = monthsToPayoff(B, r, M)!; expect(Math.ceil(n - 1e-9)).toBe(simulate(B, r, M)); });
  it('0% interest (the defect): 15,000 paying 400 = 37.5 months -> 38', () => { expect(monthsToPayoff(15000, 0, 400)).toBeCloseTo(37.5, 10); expect(Math.ceil(monthsToPayoff(15000, 0, 400)!)).toBe(38); });
  it('0% interest, 1,200 paying 100 = exactly 12 months', () => expect(monthsToPayoff(1200, 0, 100)).toBeCloseTo(12, 10));
  it('payment equal to or below the monthly interest never repays the loan (null)', () => { expect(monthsToPayoff(10000, 12, 100)).toBeNull(); expect(monthsToPayoff(10000, 12, 50)).toBeNull(); });
  it('no payment never repays; zero or negative balance is already repaid (0)', () => { expect(monthsToPayoff(1000, 5, 0)).toBeNull(); expect(monthsToPayoff(1000, 0, 0)).toBeNull(); expect(monthsToPayoff(0, 12, 400)).toBe(0); expect(monthsToPayoff(-5, 12, 400)).toBe(0); });
  it('non-numeric input is treated as zero (never NaN)', () => { expect(Number.isNaN(monthsToPayoff(NaN as any, 12, 400) as number)).toBe(false); expect(monthsToPayoff(1000, NaN as any, 100)).toBeCloseTo(10, 10); });
  it('a very small positive rate is continuous with the zero-rate result', () => { expect(Math.abs(monthsToPayoff(15000, 0.0001, 400)! - 37.5)).toBeLessThan(0.01); });
});
