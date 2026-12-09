import { describe, it, expect } from 'vitest';
import { compound } from '../../src/utils/calculators/compoundMath';

const base = { contribution: 0, contributionFrequency: 'monthly' as const, contributionTiming: 'end' as const };

describe('compound interest', () => {
  it('matches A = P(1 + r/k)^(kt) for each compounding frequency', () => {
    expect(compound({ ...base, initial: 10000, annualRatePct: 7, years: 10, compounding: 1 }).balance).toBeCloseTo(19671.51, 2);
    expect(compound({ ...base, initial: 10000, annualRatePct: 5, years: 10, compounding: 12 }).balance).toBeCloseTo(16470.09, 2);
    expect(compound({ ...base, initial: 10000, annualRatePct: 5, years: 10, compounding: 4 }).balance).toBeCloseTo(10000 * Math.pow(1.0125, 40), 2);
    expect(compound({ ...base, initial: 10000, annualRatePct: 5, years: 10, compounding: 365 }).balance).toBeCloseTo(10000 * Math.pow(1 + 0.05 / 365, 3650), 2);
  });

  it('adds monthly contributions as an ordinary annuity or an annuity due', () => {
    const i = 0.05 / 12, n = 120;
    const fvEnd = (100 * (Math.pow(1 + i, n) - 1)) / i; // 15,528.23
    const end = compound({ initial: 10000, annualRatePct: 5, years: 10, compounding: 12, contribution: 100, contributionFrequency: 'monthly', contributionTiming: 'end' });
    expect(end.balance).toBeCloseTo(16470.09 + fvEnd, 1);
    expect(end.totalContributions).toBe(10000 + 12000);
    const start = compound({ initial: 0, annualRatePct: 5, years: 10, compounding: 12, contribution: 100, contributionFrequency: 'monthly', contributionTiming: 'start' });
    expect(start.balance).toBeCloseTo(fvEnd * (1 + i), 1);
  });

  it('handles yearly contributions, zero rates, APY and inflation', () => {
    const y = compound({ initial: 0, annualRatePct: 6, years: 3, compounding: 1, contribution: 1000, contributionFrequency: 'yearly', contributionTiming: 'end' });
    expect(y.balance).toBeCloseTo(1000 * 1.06 * 1.06 + 1000 * 1.06 + 1000, 2);
    const z = compound({ initial: 500, annualRatePct: 0, years: 5, compounding: 12, contribution: 10, contributionFrequency: 'monthly', contributionTiming: 'end' });
    expect(z.balance).toBeCloseTo(1100, 6);
    expect(compound({ ...base, initial: 1, annualRatePct: 12, years: 1, compounding: 12 }).apy).toBeCloseTo(0.126825, 5);
    const inf = compound({ ...base, initial: 10000, annualRatePct: 0, years: 10, compounding: 1, inflationPct: 3 });
    expect(inf.realBalance).toBeCloseTo(10000 / Math.pow(1.03, 10), 2);
    expect(inf.years).toHaveLength(10);
  });
});
