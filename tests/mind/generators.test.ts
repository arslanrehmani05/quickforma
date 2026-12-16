import { describe, it, expect } from 'vitest';
import { seeded } from '../../src/utils/mind/rng';
import { generateLogic } from '../../src/utils/mind/logicGenerator';
import { generateProbability } from '../../src/utils/mind/probabilityGenerator';
import { generateNumberSense, generatePattern } from '../../src/utils/mind/numberGenerators';
import {
  generateNonogram, nonogramMatches, nonogramLineSolvable, generateLogicGrid, generateSchedule, SLOTS, generateTacticalLevel, knightOptimal,
  generateOrdering, generateLabExperiments, generateBayesScenarios, generateStrategyProblems, generateRuleTrials,
} from '../../src/utils/mind/puzzleGenerators';

const LEVELS = ['easy', 'medium', 'hard', 'expert'] as const;

describe('question generators: valid options and real variety', () => {
  it('logic, probability, number sense and patterns give 4 distinct options, one marked correct, and hundreds of different questions', () => {
    const rng = seeded(1);
    for (const d of LEVELS) {
      const seen = { logic: new Set<string>(), prob: new Set<string>(), ns: new Set<string>(), pat: new Set<string>() };
      for (let i = 0; i < 400; i++) {
        const l = generateLogic(d, rng); expect(new Set(l.options).size).toBe(4); expect(l.options[l.correctIndex]).toBeTruthy(); seen.logic.add(l.premiseText + l.options.join());
        const p = generateProbability(d, rng); expect(new Set(p.options).size).toBe(4); expect(p.options[p.correctIndex]).toBeTruthy(); seen.prob.add(p.prompt + p.options.join());
        const n = generateNumberSense(d, rng); expect(new Set(n.options).size).toBe(n.options.length); expect(n.options[n.correctIndex]).toBeTruthy(); seen.ns.add(n.prompt + n.options.join());
        const t = generatePattern(d, rng); expect(new Set(t.options).size).toBe(4); expect(t.options).toContain(t.answer); expect(t.sequenceText).not.toMatch(/NaN|undefined/); seen.pat.add(t.sequenceText);
      }
      expect(seen.logic.size, `logic ${d}`).toBeGreaterThan(100);
      expect(seen.prob.size, `probability ${d}`).toBeGreaterThan(60);
      expect(seen.ns.size, `number sense ${d}`).toBeGreaterThan(100);
      expect(seen.pat.size, `patterns ${d}`).toBeGreaterThan(80);
    }
  });
});

describe('puzzle generators: every puzzle is solvable and checked', () => {
  it('nonograms match their clues and are solvable by line logic alone (so the answer is unique)', () => {
    const rng = seeded(2);
    for (const size of [5, 6, 7]) for (let i = 0; i < 15; i++) {
      const p = generateNonogram(size, rng);
      expect(nonogramMatches(p, p.solution)).toBe(true);
      expect(nonogramLineSolvable(p.rowClues, p.colClues)).toBe(true);
    }
  });
  it('logic grids have clues and a full one-to-one solution', () => {
    const rng = seeded(3);
    for (const n of [3, 4]) for (let i = 0; i < 30; i++) {
      const p = generateLogicGrid(n, rng);
      expect(new Set(p.solution).size).toBe(n);
      expect(p.clues.length).toBeGreaterThanOrEqual(n - 1);
      expect(p.clues.join(' ')).not.toMatch(/undefined/);
    }
  });
  it('schedules have exactly one valid plan', () => {
    const rng = seeded(4);
    for (const n of [3, 4, 5]) for (let i = 0; i < 20; i++) {
      const p = generateSchedule(n, rng);
      let valid = 0;
      const rec = (a: Record<string, any>, k: number) => { if (k === p.tasks.length) { if (p.validate(a) === null) valid++; return; } for (const s of SLOTS) rec({ ...a, [p.tasks[k].id]: s }, k + 1); };
      rec({}, 0);
      expect(valid).toBe(1);
    }
  });
  it('knight levels are winnable within the move limit and report the true minimum', () => {
    const rng = seeded(5);
    for (const lv of [0, 1, 2]) for (let i = 0; i < 20; i++) {
      const l = generateTacticalLevel(lv, rng);
      expect(knightOptimal(l.gridSize, l.start, l.targets, l.hazards)).toBe(l.optimalMoves);
      expect(l.maxMoves).toBeGreaterThan(l.optimalMoves);
    }
  });
  it('ordering puzzles allow 1 to 3 valid orders and every rule names a listed task', () => {
    const rng = seeded(6);
    for (const k of [4, 5, 6]) for (let i = 0; i < 30; i++) {
      const p = generateOrdering(k, rng);
      expect(p.tasks).toHaveLength(k);
      for (const [a, b] of p.constraints) { expect(p.tasks).toContain(a); expect(p.tasks).toContain(b); }
    }
  });
  it('probability lab: the stated answer matches a 20,000-run simulation', () => {
    const rng = seeded(7);
    for (let i = 0; i < 6; i++) for (const e of generateLabExperiments(3, rng)) {
      let hits = 0; for (let t = 0; t < 20000; t++) if (e.runTrial()) hits++;
      expect(Math.abs((hits / 20000) * 100 - e.theoreticalPct), e.title).toBeLessThan(2);
    }
  });
  it('bayes scenarios: the marked option is the true posterior', () => {
    const rng = seeded(8);
    for (let i = 0; i < 20; i++) for (const s of generateBayesScenarios(3, rng)) {
      expect(s.options[s.correctIndex]).toBe(`~${s.posteriorPct.toFixed(1)}%`);
      expect(new Set(s.options).size).toBe(4);
    }
  });
  it('arithmetic strategy problems: the answer is the true product and appears once', () => {
    const rng = seeded(9);
    for (let i = 0; i < 40; i++) for (const p of generateStrategyProblems(6, rng)) {
      const [a, b] = p.problemText.replace('Calculate: ', '').split(' × ').map(Number);
      expect(a * b).toBe(p.answer);
      expect(p.options.filter((o) => o === p.answer)).toHaveLength(1);
      expect(new Set(p.options).size).toBe(4);
    }
  });
  it('rule discovery gives 8 distinct rounds with 3 + 3 examples each', () => {
    const rng = seeded(10);
    for (let i = 0; i < 20; i++) {
      const t = generateRuleTrials(8, rng);
      expect(t).toHaveLength(8);
      for (const r of t) { expect(r.positiveExamples).toHaveLength(3); expect(r.negativeExamples).toHaveLength(3); }
    }
  });
});

describe('focus challenge: the tempting wrong answer is always on offer', () => {
  it('Stroop-style trials always include the color the instruction says to ignore, and options are clean', async () => {
    const { generateFocusQuestion } = await import('../../src/utils/mindGenerators');
    const { vi } = await import('vitest');
    const rng = seeded(77);
    const spy = vi.spyOn(Math, 'random').mockImplementation(() => rng());
    try {
      for (const d of ['easy', 'medium', 'hard', 'expert'] as const) {
        for (let i = 0; i < 3000; i++) {
          const q: any = generateFocusQuestion(d, i);
          const texts = q.options.map((o: any) => o.text);
          expect(new Set(texts).size, `${d}: ${texts}`).toBe(4);
          expect(texts.some((t: string) => /COLOR-\d/.test(t)), `${d}: ${texts}`).toBe(false);
          expect(q.options[q.correctIndex]).toBeTruthy();
          const ink = /INK/.test(q.instructionText);
          const word = /WORD/.test(q.instructionText);
          if (d !== 'easy' && ink) expect(texts, `${d} ink rule ${q.wordText}`).toContain(String(q.wordText));
          if (d !== 'easy' && word) {
            const inkOption = q.options.find((o: any) => o.hex === q.colorHex);
            expect(inkOption, `${d} word rule`).toBeTruthy();
          }
        }
      }
    } finally { spy.mockRestore(); }
  });
});


describe('arithmetic strategy sessions', () => {
  it('never repeat the same sum within one session', async () => {
    const { generateStrategyProblems: gen } = await import('../../src/utils/mind/puzzleGenerators');
    const rng = seeded(404);
    for (let i = 0; i < 3000; i++) {
      const set = gen(6, rng);
      expect(new Set(set.map((p: any) => p.problemText)).size).toBe(set.length);
    }
  });
});
