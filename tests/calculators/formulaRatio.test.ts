import { describe, it, expect } from 'vitest';
import { wholeNumberRatio } from '../../src/utils/science/formulaRatio';

describe('whole-number mole ratios', () => {
  it('keeps ratios that are already whole', () => {
    expect(wholeNumberRatio([1, 2, 1])).toMatchObject({ values: [1, 2, 1], multiplier: 1, exact: true });
  });
  it('scales fractional ratios to the smallest multiplier', () => {
    expect(wholeNumberRatio([1, 1.5, 1]).values).toEqual([2, 3, 2]);
    expect(wholeNumberRatio([1, 1.33, 1]).values).toEqual([3, 4, 3]);
    expect(wholeNumberRatio([1, 1.25]).values).toEqual([4, 5]);
  });
  it('fixes the combustion example: 2.68 : 5.35 : 1 is C8 H16 O3, not C3 H5 O', () => {
    const r = wholeNumberRatio([2.676, 5.351, 1]);
    expect(r.values).toEqual([8, 16, 3]);
    expect(r.multiplier).toBe(3);
  });
  it('falls back to rounding when nothing fits', () => {
    expect(wholeNumberRatio([1, 1.5, 2.7], 2).exact).toBe(false);
  });
});
