import type { Rng } from './rng';
import { randInt, shuffle } from './rng';

export const MAZE_SIZE = 9;
export interface MazeCoord { r: number; c: number }
export interface MazeLevel { start: MazeCoord; goal: MazeCoord; walls: boolean[][]; shortestLength: number }

/** Length of the shortest route from start to goal, or -1 when there is none. */
export function shortestRoute(start: MazeCoord, goal: MazeCoord, walls: boolean[][]): number {
  const dist = Array.from({ length: MAZE_SIZE }, () => Array(MAZE_SIZE).fill(-1));
  const queue: MazeCoord[] = [start];
  dist[start.r][start.c] = 0;
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur.r === goal.r && cur.c === goal.c) return dist[cur.r][cur.c];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const r = cur.r + dr, c = cur.c + dc;
      if (r < 0 || c < 0 || r >= MAZE_SIZE || c >= MAZE_SIZE || walls[r][c] || dist[r][c] !== -1) continue;
      dist[r][c] = dist[cur.r][cur.c] + 1;
      queue.push({ r, c });
    }
  }
  return -1;
}

/**
 * Per level: how many extra openings are knocked through the walls of a corridor maze (more openings = more
 * ways through, easier) and the shortest route the maze must have. A grid with scattered obstacles, which this game
 * used before, almost always has a plain staircase route of 12 steps (94% to 98% of the time), so there was
 * nothing to plan and the levels did not get harder.
 */
export const MAZE_LEVELS = [
  { extraOpenings: 8, minRoute: 18 },
  { extraOpenings: 6, minRoute: 22 },
  { extraOpenings: 4, minRoute: 26 },
  { extraOpenings: 2, minRoute: 30 },
  { extraOpenings: 0, minRoute: 34 },
];

/** A 9 x 9 corridor maze: 5 x 5 rooms joined by passages, carved with a random depth-first walk. */
export function generateMaze(level: number, rng: Rng = Math.random): MazeLevel {
  const { extraOpenings, minRoute } = MAZE_LEVELS[Math.min(level, MAZE_LEVELS.length - 1)];
  const start = { r: 0, c: 0 }, goal = { r: MAZE_SIZE - 1, c: MAZE_SIZE - 1 };
  let best: MazeLevel | null = null;
  for (let attempt = 0; attempt < 400; attempt++) {
    const walls = Array.from({ length: MAZE_SIZE }, (_, r) => Array.from({ length: MAZE_SIZE }, (_, c) => r % 2 === 1 || c % 2 === 1));
    const seen = new Set<string>(['0,0']);
    const stack: MazeCoord[] = [{ r: 0, c: 0 }];
    while (stack.length) {
      const cur = stack[stack.length - 1];
      const next = shuffle(rng, [[-2, 0], [2, 0], [0, -2], [0, 2]])
        .map(([dr, dc]) => ({ r: cur.r + dr, c: cur.c + dc, dr, dc }))
        .filter((n) => n.r >= 0 && n.c >= 0 && n.r < MAZE_SIZE && n.c < MAZE_SIZE && !seen.has(`${n.r},${n.c}`))[0];
      if (!next) { stack.pop(); continue; }
      walls[cur.r + next.dr / 2][cur.c + next.dc / 2] = false;
      seen.add(`${next.r},${next.c}`);
      stack.push({ r: next.r, c: next.c });
    }
    // extra openings: knock through some of the remaining walls between two rooms
    const closed: MazeCoord[] = [];
    for (let r = 0; r < MAZE_SIZE; r++) for (let c = 0; c < MAZE_SIZE; c++) {
      if (walls[r][c] && (r + c) % 2 === 1) closed.push({ r, c }); // a wall cell between two rooms (not a pillar)
    }
    for (const w of shuffle(rng, closed).slice(0, extraOpenings)) walls[w.r][w.c] = false;

    const shortest = shortestRoute(start, goal, walls);
    const maze = { start, goal, walls, shortestLength: shortest };
    if (shortest >= minRoute) return maze;
    if (!best || shortest > best.shortestLength) best = maze;
  }
  return best!; // very unlikely: the longest maze found (still solvable: a spanning tree always connects the corners)
}
