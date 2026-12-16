import { describe, it, expect } from 'vitest';
import { generateComparisonTrial, EQUAL_SHARE } from '../../src/utils/mind/comparisonGenerator';
import { seeded } from '../../src/utils/mind/rng';

describe('number comparison pairs', () => {
  const rng = seeded(2026);
  const trials = Array.from({ length: 20000 }, () => generateComparisonTrial(rng));

  it('every value is a finite number and the shown expressions never contain 0% or Infinity', () => {
    for (const t of trials) {
      expect(Number.isFinite(t.valA) && Number.isFinite(t.valB), t.exprA + ' vs ' + t.exprB).toBe(true);
      expect(`${t.exprA} ${t.exprB}`).not.toMatch(/Infinity|NaN|\b0% of|^0 \/|\s0 \//);
    }
  });

  it('the marked answer always follows from the values', () => {
    for (const t of trials) {
      const expected = Math.abs(t.valA - t.valB) < 1e-9 ? 'equal' : t.valA > t.valB ? 'A' : 'B';
      expect(t.correctAnswer, `${t.exprA} vs ${t.exprB}`).toBe(expected);
    }
  });

  it('equal pairs really appear, at roughly the intended share, and A and B are each right about as often', () => {
    const eq = trials.filter((t) => t.correctAnswer === 'equal').length / trials.length;
    expect(eq).toBeGreaterThan(EQUAL_SHARE * 0.6);
    expect(eq).toBeLessThan(EQUAL_SHARE * 1.2);
    const a = trials.filter((t) => t.correctAnswer === 'A').length;
    const b = trials.filter((t) => t.correctAnswer === 'B').length;
    expect(Math.abs(a - b) / (a + b)).toBeLessThan(0.15);
  });

  it('the displayed text matches the numbers it was computed from', () => {
    for (const t of trials.slice(0, 3000)) {
      const frac = t.exprA.match(/^(\d+) \/ (\d+)$/);
      if (frac) expect(t.valA).toBeCloseTo(Number(frac[1]) / Number(frac[2]), 9);
      const root = t.exprA.match(/^√(\d+)$/);
      if (root) {
        expect(t.valA).toBeCloseTo(Math.sqrt(Number(root[1])), 9);
        expect(t.valB).toBeCloseTo(Number(t.exprB), 9);
      }
      const prod = t.exprA.match(/^(\d+) × (\d+)$/);
      if (prod) expect(t.valA).toBe(Number(prod[1]) * Number(prod[2]));
      const pct = t.exprB.match(/^(\d+)% of (\d+)$/);
      if (pct) expect(t.valB).toBeCloseTo((Number(pct[1]) / 100) * Number(pct[2]), 9);
    }
  });
});
