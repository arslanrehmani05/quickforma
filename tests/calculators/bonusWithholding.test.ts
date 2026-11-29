import { describe, it, expect } from 'vitest';
import { bonusWithholding } from '../../src/utils/calculators/bonusWithholding';
describe('bonus withholding 2026', () => {
  it('default: 15,000, 6% state, no prior wages: 3,300 + 930 + 217.50 + 900 = 5,347.50', () => {
    const r = bonusWithholding({ bonus: 15000, stateRatePercent: 6 });
    expect(r.federal).toBeCloseTo(3300, 8); expect(r.socialSecurity).toBeCloseTo(930, 8); expect(r.medicare).toBeCloseTo(217.5, 8); expect(r.additionalMedicare).toBe(0); expect(r.total).toBeCloseTo(5347.5, 8);
  });
  it('Social Security stops at the 184,500 wage base: ytd 180,000 + 15,000 bonus taxes only 4,500', () => {
    expect(bonusWithholding({ bonus: 15000, ytdWages: 180000 }).socialSecurity).toBeCloseTo(279, 8);
  });
  it('already above the base: no Social Security', () => { expect(bonusWithholding({ bonus: 15000, ytdWages: 184500 }).socialSecurity).toBe(0); expect(bonusWithholding({ bonus: 15000, ytdWages: 300000 }).socialSecurity).toBe(0); });
  it('exactly at the base: 184,500 - 169,500 = 15,000 fully taxed', () => { expect(bonusWithholding({ bonus: 15000, ytdWages: 169500 }).socialSecurity).toBeCloseTo(930, 8); });
  it('37% applies only to supplemental wages above 1,000,000', () => {
    const r = bonusWithholding({ bonus: 200000, ytdSupplemental: 900000 });
    expect(r.federal22).toBeCloseTo(100000 * 0.22, 8); expect(r.federal37).toBeCloseTo(100000 * 0.37, 8);
  });
  it('bonus exactly reaching 1,000,000 is all 22%', () => { const r = bonusWithholding({ bonus: 100000, ytdSupplemental: 900000 }); expect(r.federal37).toBe(0); expect(r.federal22).toBeCloseTo(22000, 8); });
  it('all 37% when already over 1,000,000', () => { expect(bonusWithholding({ bonus: 50000, ytdSupplemental: 1000000 }).federal).toBeCloseTo(18500, 8); });
  it('Additional Medicare 0.9% on wages above 200,000: ytd 195,000 + 15,000 bonus -> 10,000 over', () => { expect(bonusWithholding({ bonus: 15000, ytdWages: 195000 }).additionalMedicare).toBeCloseTo(90, 8); });
  it('Additional Medicare on the whole bonus when ytd already above 200,000', () => { expect(bonusWithholding({ bonus: 15000, ytdWages: 250000 }).additionalMedicare).toBeCloseTo(135, 8); });
  it('zero and invalid are safe', () => { expect(bonusWithholding({ bonus: 0 }).total).toBe(0); expect(bonusWithholding({ bonus: NaN }).net).toBe(0); });
});
