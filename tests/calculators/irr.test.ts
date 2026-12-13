import { describe, it, expect } from 'vitest';
import { irr, npv } from '../../src/utils/finance/irr';

const rate = (flows: number[]) => { const r = irr(flows); return r.status === 'none' ? null : r.rate; };

describe('internal rate of return', () => {
  it('matches known answers', () => {
    expect(rate([-100, 110])).toBeCloseTo(0.1, 10);
    expect(rate([-100, 60, 60])).toBeCloseTo(0.1306623863, 8);
    expect(rate([-100, 0, 0, 0, 0, 1000])).toBeCloseTo(Math.pow(10, 1 / 5) - 1, 9);
    expect(rate([-1000, 300, 400, 500])).toBeCloseTo(0.0889, 3);
  });
  it('the returned rate makes NPV zero', () => {
    for (const f of [[-100000, 30000, 35000, 40000, 35000, 25000], [-250000, 12000, 13500, 15000, 16500, 235000], [-100, 50, 20], [-500, -100, 700, 400]]) {
      const r = irr(f); expect(r.status).not.toBe('none');
      if (r.status !== 'none') expect(Math.abs(npv(r.rate, f))).toBeLessThan(1e-6);
    }
  });
  it('finds very high and negative rates instead of clipping them', () => {
    expect(rate([-1, 1000])).toBeCloseTo(999, 6);
    expect(rate([-100, 50, 20])).toBeLessThan(0);
  });
  it('says when there is no IRR', () => {
    expect(irr([-100, -50])).toEqual({ status: 'none', reason: 'no-sign-change' });
    expect(irr([100, 50])).toEqual({ status: 'none', reason: 'no-sign-change' });
    expect(irr([0, 0, 0])).toEqual({ status: 'none', reason: 'no-sign-change' });
  });
  it('flags flows whose sign changes more than once', () => {
    expect(irr([-100, 230, -132]).status).toBe('multiple'); // classic example with IRRs of 10% and 20%
    expect(irr([-100, 60, 60]).status).toBe('ok');
  });
});
