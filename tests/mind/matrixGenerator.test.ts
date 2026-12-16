import { describe, it, expect } from 'vitest';
import { generateMatrixPuzzle, predictions } from '../../src/utils/mind/matrixGenerator';
import { seeded } from '../../src/utils/mind/rng';

const SHAPES = ['circle', 'square', 'triangle'];
const toIdx = (c: any) => ({ shape: SHAPES.indexOf(c.shape), count: c.count - 1, fill: c.fill === 'solid' ? 1 : 0 });

describe('progressive matrices', () => {
  const rng = seeded(31);
  const puzzles = Array.from({ length: 4000 }, (_, i) => generateMatrixPuzzle(i % 8, rng));

  it('options are four distinct cells and exactly one is marked correct', () => {
    for (const p of puzzles) {
      const keys = p.options.map((o) => `${o.shape}|${o.count}|${o.fill}`);
      expect(new Set(keys).size).toBe(4);
      expect(p.options[p.correctIndex]).toEqual(p.correctCell);
      for (const o of p.options) { expect(o.count).toBeGreaterThanOrEqual(1); expect(o.count).toBeLessThanOrEqual(3); }
    }
  });

  it('every rule family that fits the visible cells predicts the marked answer and no other (checked on the generated grids themselves)', () => {
    for (const p of puzzles) {
      const vis = (attr: 'shape' | 'count' | 'fill') => p.grid.map((row) => row.map((c) => (c ? (toIdx(c) as any)[attr] : null)));
      for (const [attr, three] of [['shape', true], ['count', true], ['fill', false]] as const) {
        const preds = predictions(vis(attr), three);
        expect(preds.size, `${attr}: ${[...preds]}`).toBe(1);
        expect([...preds][0]).toBe((toIdx(p.correctCell) as any)[attr]);
      }
    }
  });

  it('later rounds change more attributes, and there is plenty of variety', () => {
    const varying = (p: (typeof puzzles)[number]) => ['shape', 'count', 'fill'].filter((a) => new Set(p.grid.flat().filter(Boolean).map((c: any) => c[a])).size > 1).length;
    const early = puzzles.filter((_, i) => i % 8 < 3).map(varying);
    const late = puzzles.filter((_, i) => i % 8 >= 6).map(varying);
    expect(early.reduce((a, b) => a + b, 0) / early.length).toBeLessThan(late.reduce((a, b) => a + b, 0) / late.length);
    expect(new Set(puzzles.map((p) => JSON.stringify(p.grid))).size).toBeGreaterThan(300);
    expect(new Set(puzzles.map((p) => p.ruleDescription)).size).toBeGreaterThan(20);
  });

  it('the marked answer is spread across all four positions', () => {
    const counts = [0, 0, 0, 0];
    for (const p of puzzles) counts[p.correctIndex]++;
    for (const c of counts) { expect(c / puzzles.length).toBeGreaterThan(0.2); expect(c / puzzles.length).toBeLessThan(0.3); }
  });
});
