import { describe, it, expect } from 'vitest';
import { ebayFinalValueFee, EBAY_FEE_SCHEDULES } from '../../src/utils/calculators/ebayFees';

describe('ebayFinalValueFee (current schedule)', () => {
  it('zero or invalid is free', () => { expect(ebayFinalValueFee(0).total).toBe(0); expect(ebayFinalValueFee(NaN).total).toBe(0); expect(ebayFinalValueFee(-5).total).toBe(0); });
  it('order of exactly $10.00 pays $0.30', () => { const r = ebayFinalValueFee(10); expect(r.orderFee).toBe(0.30); expect(r.percentageFee).toBeCloseTo(1.36, 10); expect(r.total).toBeCloseTo(1.66, 10); });
  it('order of $10.01 pays $0.40', () => { const r = ebayFinalValueFee(10.01); expect(r.orderFee).toBe(0.40); expect(r.total).toBeCloseTo(10.01 * 0.136 + 0.40, 10); });
  it('default example total 95: 12.92 + 0.40', () => { expect(ebayFinalValueFee(95).total).toBeCloseTo(13.32, 10); });
  it('exactly $7,500 has no upper tier', () => { const r = ebayFinalValueFee(7500); expect(r.percentageFee).toBeCloseTo(1020, 8); expect(r.total).toBeCloseTo(1020.40, 8); });
  it('$7,500.01 adds 2.35% on one cent', () => { expect(ebayFinalValueFee(7500.01).percentageFee).toBeCloseTo(1020 + 0.01 * 0.0235, 8); });
  it('$10,000: 1,020 + 2.35% of 2,500 = 1,078.75 + 0.40', () => { expect(ebayFinalValueFee(10000).total).toBeCloseTo(1079.15, 8); });
});
describe('previous schedule preserved', () => {
  it('reproduces the old 13.25% + 0.30 result', () => { expect(ebayFinalValueFee(95, EBAY_FEE_SCHEDULES.previousCalculator).total).toBeCloseTo(95 * 0.1325 + 0.30, 10); });
  it('old schedule has no upper tier', () => { expect(ebayFinalValueFee(10000, EBAY_FEE_SCHEDULES.previousCalculator).total).toBeCloseTo(1325.30, 8); });
});
