import { describe, it, expect } from 'vitest';
import { generateMaze, shortestRoute, MAZE_LEVELS, MAZE_SIZE } from '../../src/utils/mind/mazeGenerator';
import { seeded } from '../../src/utils/mind/rng';

describe('pathfinding mazes', () => {
  const rng = seeded(11);
  const byLevel = MAZE_LEVELS.map((_, l) => Array.from({ length: 600 }, () => generateMaze(l, rng)));

  it('every maze is 7 x 7, has open start and goal corners, and is solvable with the stated shortest route', () => {
    for (const mazes of byLevel) for (const m of mazes) {
      expect(m.walls).toHaveLength(MAZE_SIZE);
      for (const row of m.walls) expect(row).toHaveLength(MAZE_SIZE);
      expect(m.walls[m.start.r][m.start.c]).toBe(false);
      expect(m.walls[m.goal.r][m.goal.c]).toBe(false);
      expect(m.shortestLength).toBeGreaterThanOrEqual(12);
      expect(shortestRoute(m.start, m.goal, m.walls)).toBe(m.shortestLength);
    }
  });

  it('later levels need a longer route (the old scattered-obstacle grids needed 12 steps 94% to 98% of the time)', () => {
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const means = byLevel.map((ms) => mean(ms.map((m) => m.shortestLength)));
    for (let i = 1; i < means.length; i++) expect(means[i]).toBeGreaterThan(means[i - 1] - 0.3);
    expect(means[4]).toBeGreaterThan(means[0] + 6);
    for (const [l, mazes] of byLevel.entries()) {
      const meets = mazes.filter((m) => m.shortestLength >= MAZE_LEVELS[l].minRoute).length / mazes.length;
      expect(meets, `level ${l + 1}`).toBeGreaterThan(0.97);
    }
  });

  it('the pillar cells stay walls, so the board reads as corridors, and mazes differ from each other', () => {
    for (const m of byLevel[2]) for (let r = 1; r < MAZE_SIZE; r += 2) for (let c = 1; c < MAZE_SIZE; c += 2) expect(m.walls[r][c]).toBe(true);
    expect(new Set(byLevel[2].map((m) => JSON.stringify(m.walls))).size).toBeGreaterThan(300);
  });
});
