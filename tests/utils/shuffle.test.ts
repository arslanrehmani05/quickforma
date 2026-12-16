import { describe, it, expect } from 'vitest';
import { shuffle } from '../../src/utils/shuffle';

describe('shuffle', () => {
  it('returns a new array with the same items and leaves the input alone', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input);
    expect(out).not.toBe(input);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });

  it('handles empty and single-item arrays', () => {
    expect(shuffle([])).toEqual([]);
    expect(shuffle(['a'])).toEqual(['a']);
  });

  it('puts the first item in every position about equally often (4 items)', () => {
    const N = 40000;
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) counts[shuffle([0, 1, 2, 3]).indexOf(0)]++;
    for (const c of counts) {
      expect(c / N).toBeGreaterThan(0.235);
      expect(c / N).toBeLessThan(0.265);
    }
  });

  it('is deterministic for a given random source', () => {
    const make = () => { let s = 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
    expect(shuffle([1, 2, 3, 4, 5, 6], make())).toEqual(shuffle([1, 2, 3, 4, 5, 6], make()));
  });
});
