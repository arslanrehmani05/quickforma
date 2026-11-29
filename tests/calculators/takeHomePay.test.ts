// Take-home pay estimator (Single). Expected values come from the IRS tables (Rev. Proc. 2025-32 Table 3 cumulative amounts; Rev. Proc. 2023-34 for 2024),
// IRS Publication 15 (Social Security 6.2% to the wage base, Medicare 1.45%) and IRC 3101(b)(2) (Additional Medicare 0.9% over $200,000), not from the engine.
import { describe, it, expect } from 'vitest';
import { calculateTakeHome } from '../../src/utils/calculators/takeHomePay';

const run = (gross: number, pre = 0, state = 0, taxYear?: 2024 | 2026) => calculateTakeHome({ grossSalary: gross, preTaxDeductions: pre, stateTaxRate: state, payFrequency: 'biweekly', taxYear });
const fed = (taxable: number) => run(taxable + 16100).federalTax; // 2026, no pre-tax deductions

describe('take-home pay, federal income tax (2026 Single)', () => {
  // [taxable income at bracket top, IRS Table 3 "tax is" at that point]
  const IRS: [number, number][] = [[12400, 1240], [50400, 5800], [105700, 17966], [201775, 41024], [256225, 58448], [640600, 192979.25]];
  it('equals the IRS table at every bracket boundary and is monotonic around it', () => {
    for (const [top, tax] of IRS) { expect(fed(top)).toBeCloseTo(tax, 2); expect(fed(top - 1)).toBeLessThan(tax); expect(fed(top + 100)).toBeGreaterThan(tax); }
  });
  it('has brackets above 24% (the old component stayed at 24% forever): 250,000 gross', () => {
    // taxable 233,900: 41,024 + 32% x (233,900 - 201,775) = 51,304
    expect(run(250000).federalTax).toBeCloseTo(41024 + 0.32 * (233900 - 201775), 2);
  });
  it('default example 85,000 gross, 4,000 pre-tax: taxable 64,900 = 5,800 + 22% x 14,500 = 8,990', () => { expect(run(85000, 4000).federalTax).toBeCloseTo(8990, 2); });
  it('zero and negative-style inputs do not produce negative tax', () => { expect(run(0).federalTax).toBe(0); expect(run(10000, 20000).federalTax).toBe(0); expect(run(16100).federalTax).toBe(0); });
});

describe('take-home pay, 2024 regression (the old component was wrong here)', () => {
  it('85,000 / 4,000: taxable 66,400 = 5,426 + 22% x (66,400 - 47,150) = 9,661 (old component showed 9,629)', () => { expect(run(85000, 4000, 0, 2024).federalTax).toBeCloseTo(9661, 2); });
  it('120,000: taxable 105,400 = 17,168.50 + 24% x (105,400 - 100,525) = 18,338.50 (old component showed 15,848)', () => { expect(run(120000, 0, 0, 2024).federalTax).toBeCloseTo(18338.5, 2); });
  it('250,000: 32% and 35% brackets apply (old component stayed at 24%)', () => { expect(run(250000, 0, 0, 2024).federalTax).toBeCloseTo(53014.5, 2); });
});

describe('take-home pay, FICA and net', () => {
  it('Social Security is capped at the 2026 wage base 184,500 (11,439) and Medicare is 1.45% plus 0.9% over 200,000', () => {
    const r = run(250000); expect(r.socialSecurityTax).toBeCloseTo(11439, 2); expect(r.medicareTax).toBeCloseTo(0.0145 * 250000 + 0.009 * 50000, 2);
    const under = run(150000); expect(under.socialSecurityTax).toBeCloseTo(9300, 2); expect(under.medicareTax).toBeCloseTo(2175, 2);
  });
  it('pre-tax deductions reduce federal and state taxable income but not FICA', () => {
    const a = run(100000, 0, 5), b = run(100000, 10000, 5);
    expect(b.socialSecurityTax).toBe(a.socialSecurityTax); expect(b.stateTax).toBeCloseTo(0.05 * 90000, 6); expect(b.federalTax).toBeLessThan(a.federalTax);
  });
  it('net per paycheck: default example reconciles to the dollar', () => {
    const r = run(85000, 4000, 4.5); // 85,000 - 4,000 - (8,990 fed + 5,270 SS + 1,232.50 Medicare + 3,645 state)
    expect(r.totalTaxes).toBeCloseTo(8990 + 5270 + 1232.5 + 3645, 2); expect(r.annualNetTakeHome).toBeCloseTo(81000 - 19137.5, 2); expect(r.netPerPaycheck).toBeCloseTo(61862.5 / 26, 4);
  });
});
