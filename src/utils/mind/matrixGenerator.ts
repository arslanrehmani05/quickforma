import type { Rng } from './rng';
import { randInt, shuffle } from './rng';

export type MatrixShape = 'circle' | 'square' | 'triangle';
export interface MatrixCell { shape: MatrixShape; fill: 'empty' | 'solid'; count: number }
export interface MatrixPuzzle {
  ruleDescription: string;
  grid: (MatrixCell | null)[][]; // 3x3, the bottom-right cell is null
  correctCell: MatrixCell;
  options: MatrixCell[];
  correctIndex: number;
}

const SHAPES: MatrixShape[] = ['circle', 'square', 'triangle'];

type Attr = 'shape' | 'count' | 'fill';
// How an attribute behaves across the grid.
type Rule3 = 'const' | 'row' | 'col' | 'diagSum' | 'diagDiff';
type Rule2 = 'const' | 'row' | 'col' | 'checker' | 'xor';

type Values = number[][]; // [row][col] attribute value index

const sum3 = (r: number, c: number) => (r + c) % 3;
const diff3 = (r: number, c: number) => (r - c + 3) % 3;

/** Every rule family that fits the eight visible cells of one attribute, and what each one says the missing cell is. */
export function predictions(values: (number | null)[][], threeValued: boolean): Set<number> {
  const v = values;
  const out = new Set<number>();
  const known = (r: number, c: number) => v[r][c] as number;
  const group = (key: (r: number, c: number) => number, target: number): number | null => {
    const map = new Map<number, number>();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      if (v[r][c] === null) continue;
      const k = key(r, c);
      if (map.has(k) && map.get(k) !== known(r, c)) return null; // this family does not fit
      map.set(k, known(r, c));
    }
    return map.has(target) ? (map.get(target) as number) : null; // null when nothing in the grid pins the target down
  };
  // 'const', 'row', 'col' are shared by both kinds of attribute.
  const c0 = group(() => 0, 0); if (c0 !== null) out.add(c0);
  const row = group((r) => r, 2); if (row !== null) out.add(row);
  const col = group((_r, c) => c, 2); if (col !== null) out.add(col);
  if (threeValued) {
    const a = group(sum3, sum3(2, 2)); if (a !== null) out.add(a);
    const b = group(diff3, diff3(2, 2)); if (b !== null) out.add(b);
  } else {
    const chk = group((r, c) => (r + c) % 2, 0); if (chk !== null) out.add(chk);
    // the third cell of each row is 1 exactly when the first two differ
    if ([0, 1].every((r) => known(r, 2) === (known(r, 0) ^ known(r, 1)))) out.add(known(2, 0) ^ known(2, 1));
  }
  return out;
}

const attrValues = (rule: Rule3 | Rule2, threeValued: boolean, rng: Rng): Values => {
  const n = threeValued ? 3 : 2;
  const perm = shuffle(rng, threeValued ? [0, 1, 2] : [0, 1]);
  const bits = (): number[] => { let b: number[]; do { b = [randInt(rng, 0, 1), randInt(rng, 0, 1), randInt(rng, 0, 1)]; } while (b.every((x) => x === b[0])); return b; };
  const g: Values = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const v0 = randInt(rng, 0, n - 1);
  const flip = randInt(rng, 0, 1);
  const b3 = threeValued ? shuffle(rng, [0, 1, 2]) : bits();
  const xorFirst = [[randInt(rng, 0, 1), randInt(rng, 0, 1)], [randInt(rng, 0, 1), randInt(rng, 0, 1)], [randInt(rng, 0, 1), randInt(rng, 0, 1)]];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    switch (rule) {
      case 'const': g[r][c] = v0; break;
      case 'row': g[r][c] = b3[r]; break;
      case 'col': g[r][c] = b3[c]; break;
      case 'diagSum': g[r][c] = perm[sum3(r, c)]; break;
      case 'diagDiff': g[r][c] = perm[diff3(r, c)]; break;
      case 'checker': g[r][c] = ((r + c) % 2) ^ flip; break;
      case 'xor': g[r][c] = c < 2 ? xorFirst[r][c] : xorFirst[r][0] ^ xorFirst[r][1]; break;
    }
  }
  return g;
};

const describe3 = (a: Attr, rule: Rule3): string => {
  const word = a === 'shape' ? 'shape' : 'number of items';
  switch (rule) {
    case 'const': return '';
    case 'row': return `The ${word} stays the same along each row and changes from row to row.`;
    case 'col': return `The ${word} stays the same down each column and changes from column to column.`;
    case 'diagSum': return `The ${word} follows a repeating cycle along the diagonals, so it does not repeat within any row or column.`;
    case 'diagDiff': return `The ${word} follows a repeating cycle along the opposite diagonals, so it does not repeat within any row or column.`;
  }
};
const describe2 = (rule: Rule2): string => {
  switch (rule) {
    case 'const': return '';
    case 'row': return 'Whether the shapes are filled stays the same along each row.';
    case 'col': return 'Whether the shapes are filled stays the same down each column.';
    case 'checker': return 'The filled and empty styles alternate like a chessboard.';
    case 'xor': return 'In each row, the third cell is filled exactly when the first two cells are different.';
  }
};

const key = (c: MatrixCell) => `${c.shape}|${c.count}|${c.fill}`;

/** Round 0-2 change one attribute, 3-5 two, 6-7 all three. The marked answer is checked to be the only one the visible cells allow. */
export function generateMatrixPuzzle(round: number, rng: Rng = Math.random): MatrixPuzzle {
  const nVarying = round < 3 ? 1 : round < 6 ? 2 : 3;
  for (let attempt = 0; attempt < 500; attempt++) {
    const attrs: Attr[] = shuffle(rng, ['shape', 'count', 'fill'] as Attr[]);
    const varying = new Set(attrs.slice(0, nVarying));
    const r3: Rule3[] = ['row', 'col', 'diagSum', 'diagDiff'];
    const r2: Rule2[] = ['row', 'col', 'checker', 'xor'];
    const shapeRule: Rule3 = varying.has('shape') ? r3[randInt(rng, 0, 3)] : 'const';
    const countRule: Rule3 = varying.has('count') ? r3[randInt(rng, 0, 3)] : 'const';
    const fillRule: Rule2 = varying.has('fill') ? r2[randInt(rng, 0, 3)] : 'const';
    const shape = attrValues(shapeRule, true, rng);
    const count = attrValues(countRule, true, rng);
    const fill = attrValues(fillRule, false, rng);

    const visible = (g: Values) => g.map((row, r) => row.map((x, c) => (r === 2 && c === 2 ? null : x)));
    const checks: [Values, boolean, Rule3 | Rule2][] = [[shape, true, shapeRule], [count, true, countRule], [fill, false, fillRule]];
    let ok = true;
    for (const [g, three, rule] of checks) {
      const preds = predictions(visible(g), three);
      if (preds.size !== 1 || !preds.has(g[2][2])) { ok = false; break; }
      // a varying attribute must really vary
      if (rule !== 'const' && new Set(g.flat()).size < 2) { ok = false; break; }
    }
    if (!ok) continue;

    const cell = (r: number, c: number): MatrixCell => ({ shape: SHAPES[shape[r][c]], count: count[r][c] + 1, fill: fill[r][c] === 1 ? 'solid' : 'empty' });
    const grid: (MatrixCell | null)[][] = [0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === 2 && c === 2 ? null : cell(r, c))));
    const correctCell = cell(2, 2);

    // Wrong answers: change one attribute (preferring the ones that follow a rule), then two.
    const all: MatrixCell[] = [];
    for (const s of SHAPES) for (const n of [1, 2, 3]) for (const f of ['empty', 'solid'] as const) all.push({ shape: s, count: n, fill: f });
    const dist = (a: MatrixCell, b: MatrixCell) => Number(a.shape !== b.shape) + Number(a.count !== b.count) + Number(a.fill !== b.fill);
    const ruleAttrs = new Set<string>([...varying]);
    const wrong = shuffle(rng, all.filter((c) => key(c) !== key(correctCell)))
      .map((c) => ({ c, d: dist(c, correctCell), onRule: (c.shape !== correctCell.shape && ruleAttrs.has('shape')) || (c.count !== correctCell.count && ruleAttrs.has('count')) || (c.fill !== correctCell.fill && ruleAttrs.has('fill')) }))
      .sort((a, b) => a.d - b.d || Number(b.onRule) - Number(a.onRule))
      .slice(0, 3)
      .map((x) => x.c);
    const options = shuffle(rng, [correctCell, ...wrong]);
    const correctIndex = options.findIndex((o) => key(o) === key(correctCell));

    const rules = [describe3('shape', shapeRule), describe3('count', countRule), describe2(fillRule)].filter(Boolean);
    return { ruleDescription: rules.join(' '), grid, correctCell, options, correctIndex };
  }
  throw new Error('matrix generator: no valid puzzle found');
}
