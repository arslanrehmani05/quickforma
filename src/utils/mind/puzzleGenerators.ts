/**
 * Generators for the Mind Suite puzzle games that used to ship a fixed set of 3 to 8 puzzles.
 * Each generator builds a new puzzle per session and proves it is solvable (and, where it matters, uniquely solvable)
 * before handing it to the game.
 */
import { Rng, randInt, pick, shuffle, sample, permutations, frac } from './rng';

// ============================================================== Nonogram
export interface NonogramPuzzle { title: string; size: number; rowClues: number[][]; colClues: number[][]; solution: boolean[][] }

const runs = (line: boolean[]) => { const r: number[] = []; let c = 0; for (const v of line) { if (v) c++; else if (c) { r.push(c); c = 0; } } if (c) r.push(c); return r.length ? r : [0]; };
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** All fillings of a line of length n that match its clue. */
function linePlacements(n: number, clue: number[]): boolean[][] {
  const out: boolean[][] = [];
  for (let m = 0; m < 1 << n; m++) {
    const line = Array.from({ length: n }, (_, i) => !!(m & (1 << i)));
    if (same(runs(line), clue)) out.push(line);
  }
  return out;
}
/** Solves with line logic only; returns true when every cell is forced (so the puzzle is uniquely solvable without guessing). */
export function nonogramLineSolvable(rowClues: number[][], colClues: number[][]): boolean {
  const n = rowClues.length;
  const grid: (boolean | null)[][] = Array.from({ length: n }, () => Array(n).fill(null));
  const rowOpts = rowClues.map((c) => linePlacements(n, c));
  const colOpts = colClues.map((c) => linePlacements(n, c));
  let changed = true;
  while (changed) {
    changed = false;
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < n; k++) {
        const get = (i: number) => (pass === 0 ? grid[k][i] : grid[i][k]);
        const set = (i: number, v: boolean) => { if (pass === 0) grid[k][i] = v; else grid[i][k] = v; };
        const opts = (pass === 0 ? rowOpts : colOpts)[k].filter((o) => o.every((v, i) => get(i) === null || get(i) === v));
        if (!opts.length) return false;
        if (pass === 0) rowOpts[k] = opts; else colOpts[k] = opts;
        for (let i = 0; i < n; i++) {
          if (get(i) !== null) continue;
          if (opts.every((o) => o[i])) { set(i, true); changed = true; } else if (opts.every((o) => !o[i])) { set(i, false); changed = true; }
        }
      }
    }
  }
  return grid.every((r) => r.every((v) => v !== null));
}
export function generateNonogram(size: number, rng: Rng = Math.random): NonogramPuzzle {
  for (let tries = 0; tries < 500; tries++) {
    const density = 0.5 + rng() * 0.15;
    const solution = Array.from({ length: size }, () => Array.from({ length: size }, () => rng() < density));
    const rowClues = solution.map(runs);
    const colClues = solution[0].map((_, c) => runs(solution.map((r) => r[c])));
    if (rowClues.some((c) => c[0] === 0) || colClues.some((c) => c[0] === 0)) continue;
    if (nonogramLineSolvable(rowClues, colClues)) return { title: `${size}×${size} picture`, size, rowClues, colClues, solution };
  }
  throw new Error('nonogram generator failed');
}
/** A grid is correct when it matches every clue (any grid that fits the clues is accepted). */
export function nonogramMatches(p: NonogramPuzzle, filled: boolean[][]): boolean {
  return filled.every((r, i) => same(runs(r), p.rowClues[i])) && filled[0].every((_, c) => same(runs(filled.map((r) => r[c])), p.colClues[c]));
}

// ============================================================== Logic grid
export interface LogicGridPuzzle { title: string; itemsA: string[]; itemsB: string[]; clues: string[]; solution: number[] }

const GRID_THEMES = [
  { title: 'Office Floors', a: ['Avery', 'Blake', 'Casey', 'Devon', 'Emery', 'Finley', 'Harper', 'Jordan'], b: ['Floor 1', 'Floor 2', 'Floor 3', 'Floor 4'], ordered: true, more: 'works on a higher floor than', is: 'works on' },
  { title: 'Meeting Times', a: ['Ana', 'Ben', 'Cleo', 'Dev', 'Eli', 'Fay', 'Gus', 'Hana'], b: ['9 AM', '10 AM', '11 AM', '12 PM'], ordered: true, more: 'meets later than', is: 'meets at' },
  { title: 'Race Finish', a: ['Iris', 'Jack', 'Kai', 'Lena', 'Milo', 'Nora', 'Owen', 'Pia'], b: ['1st place', '2nd place', '3rd place', '4th place'], ordered: true, more: 'finished behind', is: 'finished in' },
  { title: 'Team Projects', a: ['Quinn', 'Rosa', 'Sami', 'Theo', 'Uma', 'Vince', 'Wren', 'Yara'], b: ['Website', 'Mobile App', 'Data Pipeline', 'Billing'], ordered: false, is: 'works on the' },
  { title: 'Home Cities', a: ['Aiden', 'Bella', 'Carlos', 'Dina', 'Ezra', 'Gwen', 'Ivan', 'Lucy'], b: ['Boston', 'Denver', 'Austin', 'Seattle'], ordered: false, is: 'lives in' },
  { title: 'Pets', a: ['Mia', 'Noel', 'Otto', 'Pearl', 'Reed', 'Sara', 'Tom', 'Vera'], b: ['a cat', 'a dog', 'a parrot', 'a rabbit'], ordered: false, is: 'owns' },
];
export function generateLogicGrid(n: number, rng: Rng = Math.random): LogicGridPuzzle {
  for (let tries = 0; tries < 300; tries++) {
    const th = pick(rng, GRID_THEMES);
    const A = sample(rng, th.a, n);
    const B = th.ordered ? th.b.slice(0, n) : sample(rng, th.b, n);
    const sol = shuffle(rng, [...Array(n).keys()]); // sol[a] = b index
    type Cl = { text: string; ok: (p: number[]) => boolean };
    const cands: Cl[] = [];
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) if (sol[a] !== b) cands.push({ text: `${A[a]} ${th.is.startsWith('finished') ? 'did not' : 'does not'} ${th.is.replace(/^(works|meets|lives|owns|finished)/, (w) => ({ works: 'work', meets: 'meet', lives: 'live', owns: 'own', finished: 'finish' } as any)[w])} ${B[b]}.`, ok: (p) => p[a] !== b });
      if (th.ordered && th.more) for (let c = 0; c < n; c++) if (c !== a && sol[a] > sol[c]) cands.push({ text: `${A[a]} ${th.more} ${A[c]}.`, ok: (p) => p[a] > p[c] });
    }
    const direct = (a: number): Cl => ({ text: `${A[a]} ${th.is} ${B[sol[a]]}.`, ok: (p) => p[a] === sol[a] });
    const perms = permutations(n);
    const clues: Cl[] = [];
    let models = perms;
    if (n >= 4 && rng() < 0.5) { const d = direct(randInt(rng, 0, n - 1)); clues.push(d); models = models.filter(d.ok); }
    for (const c of shuffle(rng, cands)) {
      if (models.length === 1) break;
      const next = models.filter(c.ok);
      if (next.length < models.length) { clues.push(c); models = next; }
    }
    if (models.length !== 1) continue;
    // drop clues that are not needed
    for (let i = clues.length - 1; i >= 0; i--) {
      const rest = clues.filter((_, j) => j !== i);
      if (perms.filter((p) => rest.every((c) => c.ok(p))).length === 1) clues.splice(i, 1);
    }
    if (clues.length < n - 1) continue;
    return { title: th.title, itemsA: A, itemsB: B, clues: shuffle(rng, clues).map((c, i) => `${i + 1}. ${c.text}`), solution: sol };
  }
  throw new Error('logic grid generator failed');
}

// ============================================================== Planning under constraints
export type TimeSlot = 'morning' | 'afternoon' | 'evening';
export const SLOTS: TimeSlot[] = ['morning', 'afternoon', 'evening'];
const SLOT_NAME: Record<TimeSlot, string> = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' };
export interface SchedulePuzzle { title: string; tasks: { id: string; name: string; requiredResource: string }[]; rules: string[]; validate: (a: Record<string, TimeSlot>) => string | null }

const SCHEDULE_THEMES: { title: string; tasks: [string, string][]; after: [number, number][] }[] = [
  // after: [i, j] means "task j after task i" is a realistic rule for this theme
  { title: 'Media Production Day', tasks: [['Podcast Recording', 'Audio Studio'], ['Audio Mastering', 'Audio Studio'], ['Video Shoot', 'Film Set'], ['Color Grading', 'Edit Suite'], ['Client Review', 'Boardroom'], ['Voice-over', 'Audio Studio']], after: [[0, 1], [2, 3], [1, 4], [3, 4], [5, 1], [2, 5]] },
  { title: 'Server Maintenance Window', tasks: [['Database Migration', 'Main Cluster'], ['Load Testing', 'Main Cluster'], ['Frontend Release', 'CDN'], ['Security Patch', 'Main Cluster'], ['Backup Verification', 'Storage Array'], ['Cache Warm-up', 'CDN']], after: [[4, 0], [0, 1], [3, 1], [1, 2], [2, 5], [4, 3]] },
  { title: 'Laboratory Protocol', tasks: [['Sample Centrifuge', 'Wet Lab'], ['Spectrometry', 'Wet Lab'], ['Culture Prep', 'Clean Room'], ['Microscopy', 'Imaging Lab'], ['Results Write-up', 'Office'], ['Equipment Calibration', 'Imaging Lab']], after: [[0, 1], [2, 3], [5, 3], [1, 4], [3, 4], [2, 0]] },
  { title: 'Restaurant Prep Day', tasks: [['Bread Baking', 'Oven'], ['Roast Vegetables', 'Oven'], ['Stock Simmering', 'Stove'], ['Sauce Reduction', 'Stove'], ['Dessert Plating', 'Pastry Bench'], ['Staff Briefing', 'Dining Room']], after: [[2, 3], [5, 4], [0, 4], [1, 3]] },
  { title: 'Construction Site Day', tasks: [['Concrete Pour', 'Crane'], ['Steel Beam Lift', 'Crane'], ['Electrical Rough-in', 'Electrician'], ['Panel Wiring', 'Electrician'], ['Safety Inspection', 'Inspector'], ['Site Cleanup', 'Labor Crew']], after: [[0, 1], [2, 3], [1, 4], [3, 4], [4, 5]] },
  { title: 'School Event Day', tasks: [['Band Rehearsal', 'Auditorium'], ['Science Fair Setup', 'Gym'], ['Award Ceremony', 'Auditorium'], ['Parent Meeting', 'Library'], ['Sports Practice', 'Gym'], ['Photo Session', 'Library']], after: [[0, 2], [1, 2], [5, 2], [3, 5]] },
];
export function generateSchedule(nTasks: number, rng: Rng = Math.random): SchedulePuzzle {
  for (let tries = 0; tries < 400; tries++) {
    const th = pick(rng, SCHEDULE_THEMES);
    const pickIdx = sample(rng, [...th.tasks.keys()], nTasks);
    const tasks = pickIdx.map((ti, i) => ({ id: `T${i + 1}`, name: th.tasks[ti][0], requiredResource: th.tasks[ti][1] }));
    const sensible = (i: number, j: number) => th.after.some(([x, y]) => x === pickIdx[i] && y === pickIdx[j]);
    const hidden = tasks.map(() => randInt(rng, 0, 2));
    // tasks sharing a resource must sit in different slots in the hidden plan
    const ok = tasks.every((t, i) => tasks.every((u, j) => j <= i || t.requiredResource !== u.requiredResource || hidden[i] !== hidden[j]));
    if (!ok) continue;
    type Rule = { text: string; err: string; ok: (s: number[]) => boolean };
    const fixed: Rule[] = [];
    tasks.forEach((t, i) => tasks.forEach((u, j) => {
      if (j > i && t.requiredResource === u.requiredResource) fixed.push({ text: `${t.name} and ${u.name} both need the ${t.requiredResource}, so they cannot be in the same slot.`, err: `Resource clash: ${t.name} and ${u.name} both need the ${t.requiredResource} at the same time.`, ok: (s) => s[i] !== s[j] });
    }));
    const cands: Rule[] = [];
    tasks.forEach((t, i) => {
      tasks.forEach((u, j) => { if (i !== j && hidden[i] < hidden[j] && sensible(i, j)) cands.push({ text: `${u.name} must happen after ${t.name}.`, err: `Order problem: ${u.name} has to come after ${t.name}.`, ok: (s) => s[i] < s[j] }); });
      SLOTS.forEach((sl, k) => {
        if (hidden[i] !== k) cands.push({ text: `The ${t.requiredResource} is not available in the ${SLOT_NAME[sl]}${tasks.filter((x) => x.requiredResource === t.requiredResource).length > 1 ? '' : ` (so ${t.name} cannot be then)`}.`, err: `The ${t.requiredResource} is unavailable in the ${SLOT_NAME[sl]}.`, ok: (s) => tasks.every((x, xi) => x.requiredResource !== t.requiredResource || s[xi] !== k) });
      });
      tasks.forEach((u, j) => { if (j > i && hidden[i] === hidden[j] && t.requiredResource !== u.requiredResource) cands.push({ text: `${t.name} and ${u.name} must run at the same time.`, err: `${t.name} and ${u.name} have to be in the same slot.`, ok: (s) => s[i] === s[j] }); });
    });
    const all: number[][] = [];
    const rec = (cur: number[]) => { if (cur.length === nTasks) { all.push(cur); return; } for (let k = 0; k < 3; k++) rec([...cur, k]); };
    rec([]);
    let models = all.filter((s) => fixed.every((r) => r.ok(s)));
    const rules: Rule[] = [...fixed];
    for (const c of shuffle(rng, cands)) {
      if (models.length === 1) break;
      if (!c.ok(hidden)) continue;
      const next = models.filter(c.ok);
      if (next.length < models.length) { rules.push(c); models = next; }
    }
    if (models.length !== 1) continue;
    for (let i = rules.length - 1; i >= fixed.length; i--) {
      const rest = rules.filter((_, j) => j !== i);
      if (all.filter((s) => rest.every((r) => r.ok(s))).length === 1) rules.splice(i, 1);
    }
    if (rules.length - fixed.length < 2 || rules.length > nTasks + 3) continue;
    const ordered = [...rules.slice(0, fixed.length), ...shuffle(rng, rules.slice(fixed.length))];
    return {
      title: th.title,
      tasks,
      rules: ordered.map((r) => `• ${r.text}`),
      validate: (a) => {
        if (tasks.some((t) => !a[t.id])) return `Please schedule all ${tasks.length} tasks.`;
        const s = tasks.map((t) => SLOTS.indexOf(a[t.id]));
        const bad = ordered.find((r) => !r.ok(s));
        return bad ? bad.err : null;
      },
    };
  }
  throw new Error('schedule generator failed');
}

// ============================================================== Knight tactical planner
export interface Coord { r: number; c: number }
export interface TacticalLevel { title: string; gridSize: number; start: Coord; targets: Coord[]; hazards: Coord[]; maxMoves: number; optimalMoves: number }
const KM = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
/** Fewest knight moves to land on every target (any order), avoiding hazards; -1 if impossible. */
export function knightOptimal(size: number, start: Coord, targets: Coord[], hazards: Coord[]): number {
  const hz = new Set(hazards.map((h) => h.r * size + h.c));
  const tIdx = new Map(targets.map((t, i) => [t.r * size + t.c, i]));
  const full = (1 << targets.length) - 1;
  const key = (p: number, m: number) => p * 64 + m;
  const startMask = tIdx.has(start.r * size + start.c) ? 1 << tIdx.get(start.r * size + start.c)! : 0;
  const seen = new Set([key(start.r * size + start.c, startMask)]);
  let frontier = [[start.r * size + start.c, startMask]];
  for (let d = 0; frontier.length; d++) {
    const next: number[][] = [];
    for (const [p, m] of frontier) {
      if (m === full) return d;
      const r = Math.floor(p / size), c = p % size;
      for (const [dr, dc] of KM) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
        const np = nr * size + nc;
        if (hz.has(np)) continue;
        const nm = tIdx.has(np) ? m | (1 << tIdx.get(np)!) : m;
        const k = key(np, nm);
        if (!seen.has(k)) { seen.add(k); next.push([np, nm]); }
      }
    }
    frontier = next;
  }
  return -1;
}
export function generateTacticalLevel(level: number, rng: Rng = Math.random): TacticalLevel {
  const cfg = [{ size: 5, t: 1, h: 2, lo: 3, hi: 5 }, { size: 5, t: 2, h: 3, lo: 4, hi: 7 }, { size: 6, t: 3, h: 5, lo: 5, hi: 9 }][Math.min(level, 2)];
  for (let tries = 0; tries < 500; tries++) {
    const cells = shuffle(rng, Array.from({ length: cfg.size * cfg.size }, (_, i) => ({ r: Math.floor(i / cfg.size), c: i % cfg.size })));
    const [start, ...rest] = cells;
    const targets = rest.slice(0, cfg.t), hazards = rest.slice(cfg.t, cfg.t + cfg.h);
    const opt = knightOptimal(cfg.size, start, targets, hazards);
    if (opt < cfg.lo || opt > cfg.hi) continue;
    return { title: `${cfg.t === 1 ? 'Reach the target' : `Collect all ${cfg.t} targets`}`, gridSize: cfg.size, start, targets, hazards, maxMoves: opt + 2, optimalMoves: opt };
  }
  throw new Error('tactical generator failed');
}

// ============================================================== Sequence ordering (real workflows with true dependencies)
export interface OrderingPuzzle { title: string; tasks: string[]; dependencies: string[]; constraints: [string, string][] }
type Flow = { title: string; steps: string[]; deps: [number, number][] }; // deps: [before, after] by step index
const FLOWS: Flow[] = [
  { title: 'Software Release', steps: ['Write the code', 'Run unit tests', 'Code review', 'Merge to main', 'Deploy to staging', 'Deploy to production', 'Write release notes'], deps: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5], [3, 6]] },
  { title: 'Customer Onboarding', steps: ['Submit application', 'Verify identity', 'Run credit check', 'Activate account', 'Send welcome kit', 'Schedule welcome call'], deps: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]] },
  { title: 'Hiring an Employee', steps: ['Post the job', 'Screen resumes', 'Phone interview', 'On-site interview', 'Check references', 'Send offer', 'First day'], deps: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6]] },
  { title: 'Baking Bread', steps: ['Mix the dough', 'Knead', 'First rise', 'Shape the loaf', 'Preheat the oven', 'Bake', 'Cool on a rack'], deps: [[0, 1], [1, 2], [2, 3], [3, 5], [4, 5], [5, 6]] },
  { title: 'Moving House', steps: ['Book the movers', 'Pack boxes', 'Change the address', 'Load the truck', 'Clean the old place', 'Unload at the new place', 'Unpack'], deps: [[0, 3], [1, 3], [3, 4], [3, 5], [5, 6]] },
  { title: 'Publishing a Book', steps: ['Write the manuscript', 'Edit', 'Design the cover', 'Typeset', 'Proofread', 'Print', 'Launch'], deps: [[0, 1], [1, 3], [3, 4], [2, 5], [4, 5], [5, 6]] },
  { title: 'Painting a Room', steps: ['Move the furniture', 'Fill the holes', 'Sand the walls', 'Tape the edges', 'Prime', 'Paint', 'Remove the tape'], deps: [[0, 1], [1, 2], [2, 4], [3, 4], [4, 5], [5, 6]] },
  { title: 'Manufacturing a Part', steps: ['Order raw material', 'Machine components', 'Sub-assembly', 'Quality inspection', 'Final assembly', 'Package', 'Ship'], deps: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { title: 'Planning a Conference', steps: ['Set the budget', 'Book the venue', 'Invite speakers', 'Open registration', 'Print badges', 'Run the event', 'Send the survey'], deps: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { title: 'Launching a Website', steps: ['Buy the domain', 'Design the pages', 'Build the site', 'Set up hosting', 'Test on phones', 'Go live', 'Submit the sitemap'], deps: [[1, 2], [2, 4], [0, 5], [3, 5], [4, 5], [5, 6]] },
  { title: 'Running a Lab Experiment', steps: ['Write the hypothesis', 'Prepare samples', 'Calibrate equipment', 'Run the trials', 'Record the data', 'Analyze results', 'Write the report'], deps: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { title: 'Filing Taxes', steps: ['Collect W-2 forms', 'Gather receipts', 'Fill in the return', 'Review the totals', 'Sign the return', 'Submit the return', 'Save a copy'], deps: [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { title: 'Changing a Tire', steps: ['Turn on hazard lights', 'Loosen the lug nuts', 'Jack up the car', 'Remove the flat', 'Mount the spare', 'Lower the car', 'Tighten the lug nuts'], deps: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { title: 'Opening a Store', steps: ['Sign the lease', 'Get permits', 'Renovate', 'Order stock', 'Hire staff', 'Train staff', 'Grand opening'], deps: [[0, 1], [1, 2], [0, 3], [0, 4], [4, 5], [2, 6], [3, 6], [5, 6]] },
];
function closure(n: number, deps: [number, number][]) {
  const r = Array.from({ length: n }, () => Array(n).fill(false));
  for (const [a, b] of deps) r[a][b] = true;
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (r[i][k] && r[k][j]) r[i][j] = true;
  return r;
}
export function generateOrdering(k: number, rng: Rng = Math.random): OrderingPuzzle {
  for (let tries = 0; tries < 500; tries++) {
    const f = pick(rng, FLOWS);
    if (f.steps.length < k) continue;
    const idx = sample(rng, [...f.steps.keys()], k).sort((a, b) => a - b);
    const cl = closure(f.steps.length, f.deps);
    // induced order on the chosen steps, then its transitive reduction (the rules shown)
    const before = (a: number, b: number) => cl[idx[a]][idx[b]];
    const edges: [number, number][] = [];
    for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (before(a, b) && !Array.from({ length: k }, (_, m) => m).some((m) => m !== a && m !== b && before(a, m) && before(m, b))) edges.push([a, b]);
    const ext = permutations(k).filter((p) => edges.every(([a, b]) => p.indexOf(a) < p.indexOf(b))).length;
    if (ext > 3 || edges.length < k - 1) continue;
    const names = idx.map((i) => f.steps[i]);
    const phr = (a: string, b: string) => pick(rng, [`${a} must come before ${b}.`, `${b} can only start after ${a}.`, `${a} has to be finished before ${b}.`]);
    return { title: f.title, tasks: shuffle(rng, names), dependencies: shuffle(rng, edges).map(([a, b]) => `• ${phr(names[a], names[b])}`), constraints: edges.map(([a, b]) => [names[a], names[b]]) };
  }
  throw new Error('ordering generator failed');
}

// ============================================================== Probability lab experiments
export interface LabExperiment { title: string; description: string; theoreticalPct: number; explanation: string; runTrial: () => boolean }
const roll = () => 1 + Math.floor(Math.random() * 6);
const choose = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
const p2 = (x: number) => Math.round(x * 10000) / 100;
const LAB: ((rng: Rng) => LabExperiment)[] = [
  (rng) => { const s = randInt(rng, 4, 10); let w = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) w++;
    return { title: `Two Dice Sum of ${s}`, description: `Roll two fair dice. How often is the sum exactly ${s}?`, theoreticalPct: p2(w / 36), explanation: `${w} of the 36 equally likely outcomes add to ${s}: ${frac(w, 36)} ≈ ${p2(w / 36)}%.`, runTrial: () => roll() + roll() === s }; },
  (rng) => { const n = randInt(rng, 4, 7), k = randInt(rng, Math.ceil(n / 2), n - 1); let c = 0; for (let j = k; j <= n; j++) c += choose(n, j);
    return { title: `At Least ${k} Heads in ${n} Flips`, description: `Flip a fair coin ${n} times. How often do you get ${k} or more heads?`, theoreticalPct: p2(c / 2 ** n), explanation: `Count the sequences with ${k} to ${n} heads: ${c} of the ${2 ** n} possible sequences, so ${p2(c / 2 ** n)}%.`, runTrial: () => { let h = 0; for (let i = 0; i < n; i++) if (Math.random() < 0.5) h++; return h >= k; } }; },
  (rng) => { const r = randInt(rng, 3, 8), b = randInt(rng, 3, 8), t = r + b;
    return { title: 'Two Red Without Replacement', description: `A bag has ${r} red and ${b} blue marbles. Draw two without putting the first back. How often are both red?`, theoreticalPct: p2((r / t) * ((r - 1) / (t - 1))), explanation: `(${r}/${t}) × (${r - 1}/${t - 1}) ≈ ${p2((r / t) * ((r - 1) / (t - 1)))}%. The second draw has one fewer red and one fewer marble.`, runTrial: () => { const bag = [...Array(r).fill(1), ...Array(b).fill(0)]; const i = Math.floor(Math.random() * t); const first = bag.splice(i, 1)[0]; const second = bag[Math.floor(Math.random() * (t - 1))]; return first === 1 && second === 1; } }; },
  (rng) => { const n = randInt(rng, 2, 6);
    return { title: `At Least One Six in ${n} Rolls`, description: `Roll a fair die ${n} times. How often do you see at least one six?`, theoreticalPct: p2(1 - (5 / 6) ** n), explanation: `1 − (5/6)^${n} ≈ ${p2(1 - (5 / 6) ** n)}%. It is easier to count the chance of no six at all and subtract it from 1.`, runTrial: () => { for (let i = 0; i < n; i++) if (roll() === 6) return true; return false; } }; },
  (rng) => { const n = randInt(rng, 3, 6); let noShare = 1; for (let i = 0; i < n; i++) noShare *= (7 - i) / 7;
    return { title: `Shared Weekday Among ${n} People`, description: `${n} people are each born on a random weekday. How often do at least two share the same day?`, theoreticalPct: p2(1 - noShare), explanation: `The chance that all ${n} days differ is ${Array.from({ length: n }, (_, i) => `${7 - i}/7`).join(' × ')} ≈ ${p2(noShare)}%, so a match happens ${p2(1 - noShare)}% of the time.`, runTrial: () => { const s = new Set<number>(); for (let i = 0; i < n; i++) { const d = Math.floor(Math.random() * 7); if (s.has(d)) return true; s.add(d); } return false; } }; },
  (rng) => { const k = randInt(rng, 2, 5);
    return { title: `Both Dice Show ${k} or More`, description: `Roll two fair dice. How often do both show ${k} or higher?`, theoreticalPct: p2(((7 - k) / 6) ** 2), explanation: `Each die has ${7 - k}/6 chance, and the dice are independent: (${7 - k}/6)² ≈ ${p2(((7 - k) / 6) ** 2)}%.`, runTrial: () => roll() >= k && roll() >= k }; },
  () => ({ title: 'Doubles on Two Dice', description: 'Roll two fair dice. How often do they show the same number?', theoreticalPct: p2(1 / 6), explanation: 'Whatever the first die shows, the second matches it with probability 1/6 ≈ 16.67%.', runTrial: () => roll() === roll() }),
  (rng) => { const n = randInt(rng, 3, 5);
    return { title: `${n} Cards, At Least One Heart`, description: `Draw ${n} cards from a shuffled 52-card deck without replacement. How often is at least one a heart?`, theoreticalPct: p2(1 - Array.from({ length: n }, (_, i) => (39 - i) / (52 - i)).reduce((a, b) => a * b, 1)), explanation: `The chance of no hearts is ${Array.from({ length: n }, (_, i) => `${39 - i}/${52 - i}`).join(' × ')}; subtract that from 1.`, runTrial: () => { const deck = shuffle(Math.random, [...Array(52).keys()]); return deck.slice(0, n).some((c) => c < 13); } }; },
];
export function generateLabExperiments(count: number, rng: Rng = Math.random): LabExperiment[] {
  return sample(rng, LAB, count).map((f) => f(rng));
}

// ============================================================== Bayes evidence update scenarios
export interface BayesScenario { title: string; context: string; prior: string; testSpec: string; question: string; options: string[]; correctIndex: number; posteriorPct: number; explanation: string }
const BAYES_CTX = [
  { title: 'Card Fraud Screening', context: 'A bank screens card transactions with an automated filter.', unit: 'transactions', item: 'a transaction', pred: 'fraudulent', posPl: 'fraudulent transactions', negPl: 'legitimate transactions', test: 'The fraud filter', verb: 'flags', past: 'flags' },
  { title: 'Factory Defect Inspection', context: 'A camera inspects parts coming off a production line.', unit: 'parts', item: 'a part', pred: 'defective', posPl: 'defective parts', negPl: 'good parts', test: 'The inspection camera', verb: 'rejects', past: 'rejects' },
  { title: 'Spam Filtering', context: 'An email service sorts incoming mail.', unit: 'emails', item: 'an email', pred: 'spam', posPl: 'spam emails', negPl: 'genuine emails', test: 'The spam filter', verb: 'flags', past: 'flags' },
  { title: 'Security Alerts', context: 'A company monitors login attempts for attacks.', unit: 'login attempts', item: 'a login attempt', pred: 'an attack', posPl: 'attacks', negPl: 'genuine logins', test: 'The alert system', verb: 'flags', past: 'flags' },
  { title: 'Plagiarism Check', context: 'A university screens submitted essays.', unit: 'essays', item: 'an essay', pred: 'plagiarized', posPl: 'plagiarized essays', negPl: 'original essays', test: 'The plagiarism checker', verb: 'flags', past: 'flags' },
  { title: 'Loan Risk Model', context: 'A lender screens applications with a risk model.', unit: 'applicants', item: 'an applicant', pred: 'going to default', posPl: 'applicants who later default', negPl: 'applicants who repay', test: 'The risk model', verb: 'flags', past: 'flags' },
  { title: 'Counterfeit Bills', context: 'A store scans cash with a counterfeit detector.', unit: 'bills', item: 'a bill', pred: 'counterfeit', posPl: 'counterfeit bills', negPl: 'genuine bills', test: 'The detector', verb: 'rejects', past: 'rejects' },
  { title: 'Quality Audit', context: 'An auditor samples invoices for billing errors.', unit: 'invoices', item: 'an invoice', pred: 'wrong', posPl: 'invoices with errors', negPl: 'correct invoices', test: 'The audit tool', verb: 'flags', past: 'flags' },
];
export function generateBayesScenarios(count: number, rng: Rng = Math.random): BayesScenario[] {
  return sample(rng, BAYES_CTX, count).map((c) => {
    for (;;) {
      const base = pick(rng, [0.5, 1, 2, 3, 5, 10]) / 100, sens = pick(rng, [80, 85, 90, 95, 99]) / 100, fpr = pick(rng, [1, 2, 5, 8, 10]) / 100;
      const post = (sens * base) / (sens * base + fpr * (1 - base));
      const f1 = (x: number) => `~${(Math.round(x * 1000) / 10).toFixed(1)}%`;
      const opts = [f1(post), f1(sens), f1(base), f1(1 - fpr)];
      if (new Set(opts).size < 4 || Math.abs(post - base) < 0.03) continue;
      const N = base < 0.01 ? 100000 : 10000, pos = base * N, caught = sens * pos, fa = fpr * (N - pos);
      const n = (x: number) => Math.round(x).toLocaleString('en-US');
      const options = shuffle(rng, opts);
      return {
        title: c.title, context: c.context,
        prior: `Base rate: ${Math.round(base * 1000) / 10}% of ${c.unit} are ${c.pred}.`,
        testSpec: `${c.test} ${c.verb} ${Math.round(sens * 100)}% of ${c.posPl}, and also ${c.verb} ${Math.round(fpr * 100)}% of ${c.negPl} by mistake.`,
        question: `${c.test} ${c.past} ${c.item}. What is the chance it is really ${c.pred}?`,
        options, correctIndex: options.indexOf(f1(post)), posteriorPct: Math.round(post * 1000) / 10,
        explanation: `Out of ${n(N)} ${c.unit}: ${n(pos)} are ${c.posPl} and ${n(caught)} of those are caught; ${n(N - pos)} are ${c.negPl} and ${n(fa)} of those are caught by mistake. ${n(caught)} ÷ ${n(caught + fa)} ≈ ${f1(post).slice(1)}. The low base rate keeps it well below ${Math.round(sens * 100)}%.`,
      };
    }
  });
}

// ============================================================== Arithmetic strategies
export interface StrategyProblem { strategyName: string; problemText: string; answer: number; options: number[]; stepsExplanation: string[] }
const STRATS: ((rng: Rng) => StrategyProblem)[] = [
  (rng) => { const a = randInt(rng, 12, 89), b = randInt(rng, 2, 9) * 10 - 1, r = b + 1;
    return { strategyName: 'Round and compensate', problemText: `${a} × ${b}`, answer: a * b, options: [a * r, a * b - 10, a * b + a * 2], stepsExplanation: [`Round ${b} up to ${r}: ${a} × ${r} = ${a * r}`, `Take back one ${a}: ${a * r} − ${a} = ${a * b}`] }; },
  (rng) => { const a = randInt(rng, 3, 24) * 4;
    return { strategyName: 'Multiply by 25 (divide by 4, times 100)', problemText: `${a} × 25`, answer: a * 25, options: [a * 25 + 100, a * 20, a * 25 - 50], stepsExplanation: [`25 is 100 ÷ 4, so divide ${a} by 4: ${a / 4}`, `Multiply by 100: ${a / 4} × 100 = ${a * 25}`] }; },
  (rng) => { const a = randInt(rng, 14, 98);
    return { strategyName: 'Multiply by 15 (10× plus half)', problemText: `${a} × 15`, answer: a * 15, options: [a * 15 + 10, a * 10 + a, a * 15 - a / 2 > 0 && Number.isInteger(a / 2) ? a * 15 - a / 2 : a * 15 + 5], stepsExplanation: [`${a} × 10 = ${a * 10}`, `Half of that is ${a} × 5 = ${a * 5}`, `Add them: ${a * 10} + ${a * 5} = ${a * 15}`] }; },
  (rng) => { const m = randInt(rng, 3, 19) * 5, d = randInt(rng, 1, 4);
    return { strategyName: 'Difference of two squares', problemText: `${m - d} × ${m + d}`, answer: m * m - d * d, options: [m * m, m * m + d * d, m * m - 2 * d], stepsExplanation: [`Both numbers are ${d} away from ${m}: (${m} − ${d})(${m} + ${d})`, `That equals ${m}² − ${d}² = ${m * m} − ${d * d} = ${m * m - d * d}`] }; },
  (rng) => { const t = randInt(rng, 1, 14), n = t * 10 + 5;
    return { strategyName: 'Square a number ending in 5', problemText: `${n} × ${n}`, answer: n * n, options: [n * n + 10, t * t * 100 + 25, n * n - 100], stepsExplanation: [`Multiply the tens part by one more: ${t} × ${t + 1} = ${t * (t + 1)}`, `Write 25 after ${t * (t + 1)}: ${(n * n).toLocaleString('en-US')}`] }; },
  (rng) => { const a = randInt(rng, 13, 99);
    return { strategyName: 'Multiply by 11', problemText: `${a} × 11`, answer: a * 11, options: [a * 11 + 10, a * 11 - 10, a * 10 + 11], stepsExplanation: [`${a} × 10 = ${a * 10}`, `Add one more ${a}: ${a * 10} + ${a} = ${a * 11}`] }; },
  (rng) => { const x = pick(rng, [15, 25, 35, 45, 55, 65]), y = 2 * randInt(rng, 3, 24);
    return { strategyName: 'Double and halve', problemText: `${x} × ${y}`, answer: x * y, options: [x * y + x, x * y - y, x * y + 20], stepsExplanation: [`Double ${x} and halve ${y}: ${2 * x} × ${y / 2}`, `${2 * x} × ${y / 2} = ${x * y}`] }; },
  (rng) => { const a = randInt(rng, 120, 960);
    return { strategyName: 'Multiply by 5 (times 10, then half)', problemText: `${a} × 5`, answer: a * 5, options: [a * 5 + 50, a * 5 - 10, a * 50], stepsExplanation: [`${a} × 10 = ${a * 10}`, `Half of ${a * 10} is ${a * 5}`] }; },
  (rng) => { const a = randInt(rng, 13, 89);
    return { strategyName: 'Multiply by 99 (times 100, minus once)', problemText: `${a} × 99`, answer: a * 99, options: [a * 100, a * 99 - 100, a * 99 + a], stepsExplanation: [`${a} × 100 = ${a * 100}`, `Subtract one ${a}: ${a * 100} − ${a} = ${a * 99}`] }; },
];
export function generateStrategyProblems(count: number, rng: Rng = Math.random): StrategyProblem[] {
  const seenText = new Set<string>();
  return sample(rng, STRATS, count).map((f) => {
    // two different strategies can produce the same sum (for example 15 x 15 as 'times 15' and as 'square a number ending in 5'); draw again so one session never repeats a sum
    let p = f(rng);
    for (let tries = 0; tries < 10 && seenText.has(p.problemText); tries++) p = f(rng);
    seenText.add(p.problemText);
    const wrong = [...new Set(p.options.filter((o) => o !== p.answer && Number.isInteger(o) && o > 0))];
    let k = 1; while (wrong.length < 3) { const c = p.answer + k * 10; if (!wrong.includes(c) && c !== p.answer) wrong.push(c); k = k > 0 ? -k : -k + 1; }
    return { ...p, problemText: `Calculate: ${p.problemText}`, options: shuffle(rng, [p.answer, ...wrong.slice(0, 3)]) };
  });
}

// ============================================================== Rule discovery
export interface RuleTrial { categoryName: string; ruleExplanation: string; positiveExamples: string[]; negativeExamples: string[]; testItem: string; satisfiesRule: boolean }
type Rule = { cat: string; text: string; gen: (rng: Rng, want: boolean) => number[] | null; test: (t: number[]) => boolean };
const isPrime = (n: number) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const triple = (rng: Rng) => [randInt(rng, 1, 40), randInt(rng, 1, 40), randInt(rng, 1, 40)];
const byTest = (test: (t: number[]) => boolean, make: (rng: Rng) => number[]) => (rng: Rng, want: boolean) => { for (let i = 0; i < 400; i++) { const t = make(rng); if (test(t) === want) return t; } return null; };
const NUM_RULES: ((rng: Rng) => Rule)[] = [
  (rng) => { const k = pick(rng, [3, 4, 5, 6, 7]); const test = (t: number[]) => t.every((x) => x % k === 0);
    return { cat: 'Divisibility', text: `Every number is a multiple of ${k}.`, test, gen: (r, w) => (w ? [0, 1, 2].map(() => k * randInt(r, 1, 12)) : byTest(test, (q) => [0, 1, 2].map(() => (randInt(q, 0, 2) ? k * randInt(q, 1, 12) : randInt(q, 2, 60))))(r, w)) }; },
  (rng) => { const d = randInt(rng, 2, 9); const test = (t: number[]) => t[1] - t[0] === d && t[2] - t[1] === d;
    return { cat: 'Number Sequences', text: `The numbers go up by exactly ${d} each time.`, test, gen: (r, w) => { const s = randInt(r, 1, 30); if (w) return [s, s + d, s + 2 * d]; const e = pick(r, [d + 1, d - 1, d * 2]); return e === d ? null : [s, s + d, s + d + e]; } }; },
  () => { const test = (t: number[]) => t[1] * 2 === t[0] + t[2];
    return { cat: 'Averages', text: 'The middle number is the average of the first and last.', test, gen: byTest(test, (r) => { const a = randInt(r, 1, 30), c = a + 2 * randInt(r, 1, 12); return r() < 0.5 ? [a, (a + c) / 2, c] : [a, (a + c) / 2 + pick(r, [-2, -1, 1, 2]), c]; }) }; },
  () => { const test = (t: number[]) => t.every(isPrime);
    return { cat: 'Prime Numbers', text: 'All three numbers are prime.', test, gen: byTest(test, (r) => [0, 1, 2].map(() => (r() < 0.75 ? pick(r, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]) : pick(r, [9, 15, 21, 25, 27, 33, 35, 39, 49, 51])))) }; },
  () => { const test = (t: number[]) => (t[0] + t[1] + t[2]) % 2 === 0;
    return { cat: 'Parity', text: 'The three numbers add up to an even number.', test, gen: byTest(test, triple) }; },
  () => { const test = (t: number[]) => t[0] < t[1] && t[1] < t[2];
    return { cat: 'Ordering', text: 'The numbers strictly increase from left to right.', test, gen: byTest(test, triple) }; },
  () => { const test = (t: number[]) => t[1] === t[0] * 2 && t[2] === t[1] * 2;
    return { cat: 'Doubling', text: 'Each number is double the one before it.', test, gen: (r, w) => { const s = randInt(r, 1, 12); return w ? [s, 2 * s, 4 * s] : pick(r, [[s, 2 * s, 3 * s], [s, s + 2, 4 * s], [s, 3 * s, 6 * s], [s, 2 * s, 4 * s + 2]]); } }; },
  (rng) => { const k = pick(rng, [10, 12, 15, 20, 24]); const test = (t: number[]) => t[0] + t[1] + t[2] === k;
    return { cat: 'Sums', text: `The three numbers always add up to ${k}.`, test, gen: (r, w) => { const a = randInt(r, 1, k - 2), b = randInt(r, 1, k - a - 1); return w ? [a, b, k - a - b] : [a, b, k - a - b + pick(r, [-2, -1, 1, 2, 3])].map((x) => Math.max(1, x)); } }; },
  () => { const test = (t: number[]) => t.every((x) => x % 2 === 1);
    return { cat: 'Odd Numbers', text: 'All three numbers are odd.', test, gen: byTest(test, triple) }; },
  () => { const test = (t: number[]) => t[2] === t[0] + t[1];
    return { cat: 'Sums', text: 'The last number is the sum of the first two.', test, gen: (r, w) => { const a = randInt(r, 1, 30), b = randInt(r, 1, 30); return w ? [a, b, a + b] : [a, b, a + b + pick(r, [-3, -1, 1, 2, 4])]; } }; },
  () => { const test = (t: number[]) => t.every((x) => Number.isInteger(Math.sqrt(x)));
    return { cat: 'Square Numbers', text: 'Every number is a perfect square.', test, gen: byTest(test, (r) => [0, 1, 2].map(() => (r() < 0.75 ? randInt(r, 1, 12) ** 2 : randInt(r, 2, 140)))) }; },
];
const WORDS = ['ant', 'bee', 'cat', 'dog', 'elk', 'fox', 'owl', 'yak', 'bear', 'crab', 'deer', 'frog', 'goat', 'hawk', 'lion', 'mole', 'swan', 'wolf', 'camel', 'eagle', 'horse', 'koala', 'lemur', 'moose', 'otter', 'panda', 'shark', 'tiger', 'zebra', 'donkey', 'falcon', 'iguana', 'jaguar', 'monkey', 'parrot', 'rabbit', 'turtle', 'walrus', 'dolphin', 'giraffe', 'leopard', 'octopus', 'penguin', 'raccoon', 'squirrel', 'flamingo', 'elephant', 'kangaroo'];
const WORD_RULES: Rule[] = [
  { cat: 'Word Length', text: 'Each word is longer than the one before it.', test: (t) => t[0] < t[1] && t[1] < t[2], gen: () => null },
  { cat: 'Alphabetical Order', text: 'The words are in alphabetical order.', test: (t) => t[0] < t[1] && t[1] < t[2], gen: () => null },
  { cat: 'Same First Letter', text: 'All three words start with the same letter.', test: () => true, gen: () => null },
];
function wordTrial(rng: Rng, which: number, want: boolean): string | null {
  for (let i = 0; i < 500; i++) {
    let w: string[];
    if (which === 2) {
      const first = pick(rng, 'bcdfghlmprst'.split(''));
      const pool = WORDS.filter((x) => x[0] === first);
      w = want && pool.length >= 3 ? sample(rng, pool, 3) : sample(rng, WORDS, 3);
      const ok = w.every((x) => x[0] === w[0][0]);
      if (ok === want) return w.join(', ');
      continue;
    }
    w = sample(rng, WORDS, 3);
    const ok = which === 0 ? w[0].length < w[1].length && w[1].length < w[2].length : w[0] < w[1] && w[1] < w[2];
    if (ok === want) return w.join(', ');
  }
  return null;
}
export function generateRuleTrials(count: number, rng: Rng = Math.random): RuleTrial[] {
  const out: RuleTrial[] = [];
  const numFams = shuffle(rng, NUM_RULES);
  const wordIdx = shuffle(rng, [0, 1, 2]);
  const plan = shuffle(rng, [...numFams.slice(0, count - 2).map((f) => ({ kind: 'num' as const, f })), ...wordIdx.slice(0, 2).map((w) => ({ kind: 'word' as const, w }))]);
  for (const step of plan) {
    const satisfies = rng() < 0.5;
    if (step.kind === 'num') {
      for (let attempt = 0; attempt < 50; attempt++) {
        const r = step.f(rng);
        const mk = (want: boolean) => { const t = r.gen(rng, want); return t && r.test(t) === want && t.every((x) => Number.isInteger(x) && x > 0) ? t.join(', ') : null; };
        const pos = [mk(true), mk(true), mk(true)], neg = [mk(false), mk(false), mk(false)], test = mk(satisfies);
        if ([...pos, ...neg, test].some((x) => !x) || new Set([...pos, ...neg, test]).size < 7) continue;
        out.push({ categoryName: r.cat, ruleExplanation: r.text, positiveExamples: pos as string[], negativeExamples: neg as string[], testItem: test!, satisfiesRule: satisfies });
        break;
      }
    } else {
      const rule = WORD_RULES[step.w];
      const pos = [0, 1, 2].map(() => wordTrial(rng, step.w, true)), neg = [0, 1, 2].map(() => wordTrial(rng, step.w, false)), test = wordTrial(rng, step.w, satisfies);
      if ([...pos, ...neg, test].some((x) => !x) || new Set([...pos, ...neg, test]).size < 7) continue;
      out.push({ categoryName: rule.cat, ruleExplanation: rule.text, positiveExamples: pos as string[], negativeExamples: neg as string[], testItem: test!, satisfiesRule: satisfies });
    }
  }
  while (out.length < count) { // top up with number rules if a word rule could not be built
    const r = pick(rng, NUM_RULES)(rng); const satisfies = rng() < 0.5;
    const mk = (want: boolean) => { const t = r.gen(rng, want); return t && r.test(t) === want && t.every((x) => Number.isInteger(x) && x > 0) ? t.join(', ') : null; };
    const pos = [mk(true), mk(true), mk(true)], neg = [mk(false), mk(false), mk(false)], test = mk(satisfies);
    if ([...pos, ...neg, test].some((x) => !x) || new Set([...pos, ...neg, test]).size < 7) continue;
    out.push({ categoryName: r.cat, ruleExplanation: r.text, positiveExamples: pos as string[], negativeExamples: neg as string[], testItem: test!, satisfiesRule: satisfies });
  }
  return out.slice(0, count);
}
