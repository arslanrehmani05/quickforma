// SBA 7(a) upfront fee, FY2027. Expected values are worked by hand from SBA Information Notice 5000-881797:
// fee = tier % x GUARANTEED portion; guaranteed portion = up to 85% (loans <= $150,000) or 75% (above); tiers from the gross loan amount.
import { describe, it, expect } from 'vitest';
import { sbaUpfrontFee } from '../../src/utils/calculators/sbaFees';

const fee = (L: number, years = 10) => sbaUpfrontFee(L, years).fee;
describe('SBA 7(a) upfront guaranty fee (FY2027)', () => {
  it('500,000: 75% guaranteed = 375,000 x 3% = 11,250 (the old tool charged 15,000 = 3% of the whole loan)', () => expect(fee(500000)).toBeCloseTo(11250, 2));
  it('100,000: 85% = 85,000 x 2% = 1,700 (the old tool charged 0)', () => expect(fee(100000)).toBeCloseTo(1700, 2));
  it('tier boundaries: 150,000 -> 127,500 x 2% = 2,550; 150,001 -> 112,500.75 x 3% = 3,375.02', () => { expect(fee(150000)).toBeCloseTo(2550, 2); expect(fee(150001)).toBeCloseTo(3375.0225, 3); });
  it('700,000 -> 525,000 x 3% = 15,750; 700,001 -> 525,000.75 x 3.5% = 18,375.03', () => { expect(fee(700000)).toBeCloseTo(15750, 2); expect(fee(700001)).toBeCloseTo(18375.02625, 3); });
  it('2,000,000: guaranteed 1,500,000 = 1,000,000 x 3.5% + 500,000 x 3.75% = 53,750', () => expect(fee(2000000)).toBeCloseTo(53750, 2));
  it('5,000,000 maximum: guaranteed 3,750,000 = 35,000 + 2,750,000 x 3.75% = 138,125', () => expect(fee(5000000)).toBeCloseTo(138125, 2));
  it('maturity of 12 months or less: 0.25% of the guaranteed portion (500,000 -> 937.50)', () => expect(fee(500000, 1)).toBeCloseTo(937.5, 2));
  it('zero or invalid loan amounts give a zero fee', () => { expect(fee(0)).toBe(0); expect(fee(NaN as any)).toBe(0); expect(fee(-1)).toBe(0); });
  it('the fee is never higher than the fee on the whole loan at the top rate', () => { for (const L of [100000, 500000, 900000, 3000000]) expect(fee(L)).toBeLessThan(L * 0.0375); });
});
