export type Block = [number, number];

/**
 * Shapes for the Mental Rotation game. Every shape here is chiral: its mirror image cannot be turned into the
 * original by any rotation. That is what makes "same shape, rotated" and "mirror image" different answers. The game
 * used to include two symmetric shapes (a W-shaped one and a T-shaped one) whose mirror image IS a rotation, so a
 * "mirror" trial with one of them was really the same shape, and the right answer was marked wrong.
 */
export const CHIRAL_POLYOMINOES: { name: string; blocks: Block[] }[] = [
  { name: 'F', blocks: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]] },
  { name: 'L', blocks: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]] },
  { name: 'N', blocks: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]] },
  { name: 'P', blocks: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]] },
  { name: 'Y', blocks: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1]] },
  { name: 'Z', blocks: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]] },
  { name: 'L-hook', blocks: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3]] },
];

const normalize = (blocks: Block[]): string => {
  const minX = Math.min(...blocks.map((b) => b[0]));
  const minY = Math.min(...blocks.map((b) => b[1]));
  return blocks
    .map(([x, y]) => [x - minX, y - minY] as Block)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map((b) => b.join(','))
    .join(';');
};
const rotate90 = (blocks: Block[]): Block[] => blocks.map(([x, y]) => [-y, x] as Block);
const mirror = (blocks: Block[]): Block[] => blocks.map(([x, y]) => [-x, y] as Block);

/** True when no rotation of the shape equals its mirror image. */
export function isChiral(blocks: Block[]): boolean {
  const target = normalize(mirror(blocks));
  let r = blocks;
  for (let i = 0; i < 4; i++) {
    if (normalize(r) === target) return false;
    r = rotate90(r);
  }
  return true;
}
