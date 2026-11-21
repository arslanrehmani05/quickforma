// Employer cost. Rates from IRS Publication 15 (2026): employer Social Security 6.2% to the $184,500 wage base, Medicare 1.45%; FUTA 0.6% on the first $7,000.
import { describe, it, expect } from 'vitest';
import { calculateEmployerCost } from '../../src/utils/calculators/employerCost';

const base = { sutaRatePercent: 3.2, workersCompRatePercent: 1.2, healthBenefitAnnual: 7500, retirementMatchPercent: 4 };
const run = (baseSalary: number, extra: any = {}) => calculateEmployerCost({ baseSalary, ...base, ...extra });

describe('employer cost', () => {
  it('default example 80,000: SS 4,960 + Medicare 1,160 + FUTA 42 + SUTA 320 + comp 960 = 7,442; benefits 10,700; total 98,142', () => {
    const r = run(80000); expect(r.ficaSs).toBeCloseTo(4960, 2); expect(r.ficaMed).toBeCloseTo(1160, 2); expect(r.futa).toBeCloseTo(42, 2); expect(r.suta).toBeCloseTo(320, 2); expect(r.workersComp).toBeCloseTo(960, 2);
    expect(r.totalPayrollTaxes).toBeCloseTo(7442, 2); expect(r.totalBenefits).toBeCloseTo(10700, 2); expect(r.totalBurdenedCost).toBeCloseTo(98142, 2); expect(r.burdenMultiplier).toBeCloseTo(98142 / 80000, 6);
  });
  it('Social Security wage base is 184,500 in 2026: 175,000 pays 0.062 x 175,000 = 10,850 (the 2024 base of 168,600 gave 10,453.20)', () => {
    expect(run(175000).ficaSs).toBeCloseTo(10850, 2);
    expect(run(175000, { taxYear: 2024 }).ficaSs).toBeCloseTo(10453.2, 2);
  });
  it('the cap: 184,500 and anything above pay 11,439', () => { expect(run(184500).ficaSs).toBeCloseTo(11439, 2); expect(run(184501).ficaSs).toBeCloseTo(11439, 2); expect(run(500000).ficaSs).toBeCloseTo(11439, 2); });
  it('Medicare is uncapped; FUTA stops at 7,000 of wages (42)', () => { expect(run(500000).ficaMed).toBeCloseTo(7250, 2); expect(run(500000).futa).toBeCloseTo(42, 2); expect(run(5000).futa).toBeCloseTo(30, 2); });
  it('SUTA uses the first 10,000 by default (stated assumption) and the state base when supplied', () => { expect(run(80000).suta).toBeCloseTo(320, 2); expect(run(80000, { sutaWageBase: 40000 }).suta).toBeCloseTo(1280, 2); expect(run(6000).suta).toBeCloseTo(192, 2); });
  it('zero or invalid salary gives no taxes and a multiplier of 1', () => { const r = run(0); expect(r.totalPayrollTaxes).toBe(0); expect(r.burdenMultiplier).toBe(1); expect(Number.isNaN(run(NaN as any).totalBurdenedCost)).toBe(false); });
});
