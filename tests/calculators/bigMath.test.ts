import { describe, it, expect } from 'vitest';
import { factorialBig, permBig, combBig, fmtBig, fmtReal, powerReal } from '../../src/utils/calculators/bigMath';

describe('exact combinatorics', () => {
  it('factorials, permutations and combinations', () => {
    expect(factorialBig(0)).toBe(1n);
    expect(factorialBig(20)).toBe(2432902008176640000n);
    expect(factorialBig(25)).toBe(15511210043330985984000000n);
    expect(permBig(8, 3)).toBe(336n);
    expect(combBig(8, 3)).toBe(56n);
    expect(combBig(52, 5)).toBe(2598960n);
    expect(combBig(100, 50)).toBe(100891344545564193334812497256n);
    expect(permBig(3, 5)).toBe(0n);
    expect(combBig(3, 5)).toBe(0n);
  });
  it('formats large integers', () => {
    expect(fmtBig(2598960n).text).toBe('2,598,960');
    const f = fmtBig(factorialBig(52));
    expect(f.digits).toBe(68);
    expect(f.text).toBe('8.0658 × 10^67');
  });
});

describe('real powers', () => {
  it('handles negative, zero and huge exponents', () => {
    expect(powerReal(10, -2)).toMatchObject({ ok: true, text: '0.01' });
    expect(powerReal(10, 0)).toMatchObject({ ok: true, text: '1' });
    expect(powerReal(2, 10)).toMatchObject({ ok: true, text: '1,024' });
    expect(powerReal(10, 400)).toMatchObject({ ok: true, text: '1 × 10^400' });
    expect(powerReal(2, 2000)).toMatchObject({ ok: true, text: '1.14813 × 10^602' });
    expect(powerReal(-2, 3)).toMatchObject({ ok: true, text: '-8' });
    expect(powerReal(-2, 0.5).ok).toBe(false);
    expect(powerReal(0, -1).ok).toBe(false);
  });
  it('formats reals without float noise', () => {
    expect(fmtReal(0.1 + 0.2)).toBe('0.3');
    expect(fmtReal(12.100000000000001)).toBe('12.1');
    expect(fmtReal(-0.0000000001)).toBe('-1 × 10^-10');
    expect(fmtReal(1e20)).toBe('1 × 10^20');
  });
});
