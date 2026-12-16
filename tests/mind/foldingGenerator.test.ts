import { describe, it, expect } from 'vitest';
import { generateFoldingPuzzle, FOLDS, foldForward, setKey, type FoldingPuzzle } from '../../src/utils/mind/foldingGenerator';
import { seeded } from '../../src/utils/mind/rng';

const foldsOf = (p: FoldingPuzzle) => p.foldSteps.map((s) => Object.values(FOLDS).find((f) => s.endsWith(f.text))!);
const cells = Array.from({ length: 16 }, (_, i) => ({ x: i % 4, y: Math.floor(i / 4) }));

describe('paper folding puzzles', () => {
  const rng = seeded(5);
  const puzzles = Array.from({ length: 4000 }, (_, i) => generateFoldingPuzzle(i % 8, rng));

  it('the marked answer is exactly the set of cells that land on a punched cell when the sheet is folded (checked by folding forward)', () => {
    for (const p of puzzles) {
      const folds = foldsOf(p);
      expect(folds.length).toBeGreaterThan(0);
      const punched = new Set(p.finalPunch.map((h) => `${h.x},${h.y}`));
      const expected = cells.filter((c) => foldForward([c], folds).every((q) => punched.has(`${q.x},${q.y}`)));
      expect(setKey(p.correctUnfolded), p.foldSteps.join(' ')).toBe(setKey(expected));
      expect(setKey(p.options[p.correctIndex])).toBe(setKey(expected));
    }
  });

  it('the punched cells are on the folded sheet, and the three wrong options are genuinely different from the right one', () => {
    for (const p of puzzles) {
      const region = new Set(p.foldedRegion.map((h) => `${h.x},${h.y}`));
      for (const h of p.finalPunch) expect(region.has(`${h.x},${h.y}`)).toBe(true);
      const keys = p.options.map(setKey);
      expect(new Set(keys).size).toBe(4);
      for (const o of p.options) for (const h of o) { expect(h.x).toBeGreaterThanOrEqual(0); expect(h.x).toBeLessThanOrEqual(3); expect(h.y).toBeGreaterThanOrEqual(0); expect(h.y).toBeLessThanOrEqual(3); }
    }
  });

  it('rounds get harder: more folds, diagonal folds and two punches later on', () => {
    const byRound = (r: number) => puzzles.filter((_, i) => i % 8 === r);
    expect(byRound(0).every((p) => p.foldSteps.length === 1 && p.finalPunch.length === 1)).toBe(true);
    expect(byRound(2).every((p) => /corner/.test(p.foldSteps[0]))).toBe(true);
    expect(byRound(4).every((p) => p.foldSteps.length === 2)).toBe(true);
    expect(byRound(6).every((p) => p.foldSteps.length === 2 && p.finalPunch.length === 2)).toBe(true);
    expect(byRound(7).every((p) => p.foldSteps.length === 1 && p.finalPunch.length === 2)).toBe(true);
  });

  it('there is real variety (the old game had 12 puzzles in total) and the answer sits in every position', () => {
    expect(new Set(puzzles.map((p) => p.foldSteps.join() + setKey(p.finalPunch))).size).toBeGreaterThan(150);
    const counts = [0, 0, 0, 0]; for (const p of puzzles) counts[p.correctIndex]++;
    for (const c of counts) { expect(c / puzzles.length).toBeGreaterThan(0.2); expect(c / puzzles.length).toBeLessThan(0.3); }
  });
});
