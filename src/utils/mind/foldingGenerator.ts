import type { Rng } from './rng';
import { randInt, shuffle } from './rng';

export interface HoleCoord { x: number; y: number }
export interface FoldingPuzzle {
  foldSteps: string[];
  finalPunch: HoleCoord[];
  correctUnfolded: HoleCoord[];
  options: HoleCoord[][];
  correctIndex: number;
  /** The cells that are still on top after all folds (the part of the sheet that is shown folded and punched). */
  foldedRegion: HoleCoord[];
}

// The sheet is a 4 x 4 grid of cells, x to the right and y downward.
export interface Fold {
  id: 'left-over-right' | 'right-over-left' | 'top-down' | 'bottom-up' | 'diagonal-main' | 'diagonal-anti';
  text: string;
  /** True when the cell stays on top after this fold (the rest is folded over onto it). */
  keeps: (p: HoleCoord) => boolean;
  /** Where a cell on the folded-over part lands: its mirror image across the crease. */
  reflect: (p: HoleCoord) => HoleCoord;
  axis: 'x' | 'y' | 'diagonal';
}

export const FOLDS: Record<Fold['id'], Fold> = {
  'left-over-right': { id: 'left-over-right', axis: 'x', text: 'Fold the left half over onto the right half.', keeps: (p) => p.x >= 2, reflect: (p) => ({ x: 3 - p.x, y: p.y }) },
  'right-over-left': { id: 'right-over-left', axis: 'x', text: 'Fold the right half over onto the left half.', keeps: (p) => p.x <= 1, reflect: (p) => ({ x: 3 - p.x, y: p.y }) },
  'top-down': { id: 'top-down', axis: 'y', text: 'Fold the top half down onto the bottom half.', keeps: (p) => p.y >= 2, reflect: (p) => ({ x: p.x, y: 3 - p.y }) },
  'bottom-up': { id: 'bottom-up', axis: 'y', text: 'Fold the bottom half up onto the top half.', keeps: (p) => p.y <= 1, reflect: (p) => ({ x: p.x, y: 3 - p.y }) },
  'diagonal-main': { id: 'diagonal-main', axis: 'diagonal', text: 'Fold the top-right corner over to the bottom-left corner (the crease runs from the top-left corner to the bottom-right corner).', keeps: (p) => p.x <= p.y, reflect: (p) => ({ x: p.y, y: p.x }) },
  'diagonal-anti': { id: 'diagonal-anti', axis: 'diagonal', text: 'Fold the top-left corner over to the bottom-right corner (the crease runs from the bottom-left corner to the top-right corner).', keeps: (p) => p.x + p.y >= 3, reflect: (p) => ({ x: 3 - p.y, y: 3 - p.x }) },
};

const key = (p: HoleCoord) => `${p.x},${p.y}`;
export const setKey = (holes: HoleCoord[]) => holes.map(key).sort().join(';');
const dedupe = (holes: HoleCoord[]): HoleCoord[] => { const seen = new Set<string>(); return holes.filter((h) => (seen.has(key(h)) ? false : (seen.add(key(h)), true))); };

const allCells: HoleCoord[] = [];
for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) allCells.push({ x, y });

/** Fold the sheet forward: every hole on a folded-over part moves onto its mirror image, so the result is what a punch through the folded sheet would show. */
export function foldForward(holes: HoleCoord[], folds: Fold[]): HoleCoord[] {
  let cur = holes;
  for (const f of folds) cur = dedupe(cur.map((h) => (f.keeps(h) ? h : f.reflect(h))));
  return cur;
}

/** Unfold: the holes on the top layer appear again on each folded-over part, last fold first. */
export function unfold(punch: HoleCoord[], folds: Fold[], replaceAxis?: { index: number; with: Fold }): HoleCoord[] {
  let cur = punch;
  for (let i = folds.length - 1; i >= 0; i--) {
    const f = replaceAxis && replaceAxis.index === i ? replaceAxis.with : folds[i];
    cur = dedupe([...cur, ...cur.map(f.reflect)]);
  }
  return cur;
}

/** Rounds 0-1: one fold; 2: a diagonal fold; 3-4: two folds; 5-6: two folds and two punches; 7: a diagonal fold and two punches. */
export function generateFoldingPuzzle(round: number, rng: Rng = Math.random): FoldingPuzzle {
  const axisX: Fold['id'][] = ['left-over-right', 'right-over-left'];
  const axisY: Fold['id'][] = ['top-down', 'bottom-up'];
  const diag: Fold['id'][] = ['diagonal-main', 'diagonal-anti'];
  let folds: Fold[];
  if (round === 2 || round === 7) folds = [FOLDS[diag[randInt(rng, 0, 1)]]];
  else if (round < 2) folds = [FOLDS[(rng() < 0.5 ? axisX : axisY)[randInt(rng, 0, 1)]]];
  else {
    const a = FOLDS[axisX[randInt(rng, 0, 1)]], b = FOLDS[axisY[randInt(rng, 0, 1)]];
    folds = rng() < 0.5 ? [a, b] : [b, a];
  }
  const nPunch = round >= 5 ? 2 : 1;

  // The cells still on top after every fold (a cell that a fold moves is not on top).
  const finalRegion = allCells.filter((p) => folds.every((f) => f.keeps(p)));
  const punch = shuffle(rng, finalRegion).slice(0, nPunch);
  const correct = unfold(punch, folds);

  // Wrong answers: skip one unfold, reflect with the wrong axis, drop a hole, or shift a hole by one cell.
  const pool: HoleCoord[][] = [];
  for (let i = 0; i < folds.length; i++) {
    const partial = punch; // unfold everything except fold i
    let cur = partial;
    for (let j = folds.length - 1; j >= 0; j--) if (j !== i) cur = dedupe([...cur, ...cur.map(folds[j].reflect)]);
    pool.push(cur);
  }
  for (let i = 0; i < folds.length; i++) {
    if (folds[i].axis === 'diagonal') continue;
    const wrongFold = folds[i].axis === 'x' ? FOLDS['top-down'] : FOLDS['left-over-right'];
    pool.push(unfold(punch, folds, { index: i, with: wrongFold }));
  }
  if (correct.length > 1) for (let i = 0; i < correct.length; i++) pool.push(correct.filter((_, k) => k !== i));
  for (let i = 0; i < correct.length; i++) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const moved = { x: correct[i].x + dx, y: correct[i].y + dy };
      if (moved.x < 0 || moved.x > 3 || moved.y < 0 || moved.y > 3) continue;
      pool.push(dedupe(correct.map((h, k) => (k === i ? moved : h))));
    }
  }
  const seen = new Set<string>([setKey(correct)]);
  const wrong: HoleCoord[][] = [];
  for (const cand of shuffle(rng, pool)) {
    const k = setKey(cand);
    if (!cand.length || seen.has(k)) continue;
    seen.add(k); wrong.push(cand);
    if (wrong.length === 3) break;
  }
  while (wrong.length < 3) { // extremely unlikely: fall back to a random different set of the same size
    const cand = shuffle(rng, allCells).slice(0, correct.length);
    const k = setKey(cand);
    if (!seen.has(k)) { seen.add(k); wrong.push(cand); }
  }
  const options = shuffle(rng, [correct, ...wrong]);
  const correctIndex = options.findIndex((o) => setKey(o) === setKey(correct));
  return { foldSteps: folds.map((f, i) => `${i + 1}. ${f.text}`), finalPunch: punch, correctUnfolded: correct, options, correctIndex, foldedRegion: finalRegion };
}
