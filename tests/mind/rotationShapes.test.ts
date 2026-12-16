import { describe, it, expect } from 'vitest';
import { CHIRAL_POLYOMINOES, isChiral } from '../../src/utils/mind/rotationShapes';

describe('mental rotation shapes', () => {
  it('every shape is chiral, so a mirror trial really differs from a rotation trial', () => {
    for (const s of CHIRAL_POLYOMINOES) expect(isChiral(s.blocks), s.name).toBe(true);
  });
  it('the checker rejects the two symmetric shapes the game used to contain', () => {
    expect(isChiral([[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]])).toBe(false); // W shape
    expect(isChiral([[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]])).toBe(false); // T shape
  });
  it('shapes are connected, distinct and have at least five cells', () => {
    const seen = new Set<string>();
    for (const s of CHIRAL_POLYOMINOES) {
      expect(s.blocks.length).toBeGreaterThanOrEqual(5);
      seen.add(s.blocks.map((b) => b.join(',')).sort().join(';'));
      const set = new Set(s.blocks.map((b) => b.join(',')));
      const stack = [s.blocks[0]]; const reached = new Set([s.blocks[0].join(',')]);
      while (stack.length) { const [x, y] = stack.pop()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (set.has(k) && !reached.has(k)) { reached.add(k); stack.push([x + dx, y + dy]); } } }
      expect(reached.size, s.name).toBe(s.blocks.length);
    }
    expect(seen.size).toBe(CHIRAL_POLYOMINOES.length);
  });
});
