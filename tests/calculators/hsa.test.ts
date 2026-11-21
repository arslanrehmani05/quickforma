import { describe, it, expect } from 'vitest';
import { hsaContributionLimit, hsaAnnualTaxSavings, HSA_LIMITS } from '../../src/utils/calculators/hsa';
describe('HSA limits', () => {
  it('2026 self-only 4,400 and family 8,750 (Rev. Proc. 2025-19)', () => { expect(hsaContributionLimit('self', false)).toBe(4400); expect(hsaContributionLimit('family', false)).toBe(8750); });
  it('catch-up 1,000 at 55+', () => { expect(hsaContributionLimit('self', true)).toBe(5400); expect(hsaContributionLimit('family', true)).toBe(9750); });
  it('2024 preserved', () => { expect(hsaContributionLimit('self', false, 2024)).toBe(4150); expect(HSA_LIMITS[2024].family).toBe(8300); });
});
describe('HSA tax savings', () => {
  it('payroll: 4,400 x (24% + 7.65%) = 1,392.60', () => { expect(hsaAnnualTaxSavings(4400, 24, true)).toBeCloseTo(1392.6, 8); });
  it('non-payroll: income tax only = 1,056', () => { expect(hsaAnnualTaxSavings(4400, 24, false)).toBeCloseTo(1056, 8); });
  it('negative input safe', () => { expect(hsaAnnualTaxSavings(-1, 24, true)).toBe(0); });
});
