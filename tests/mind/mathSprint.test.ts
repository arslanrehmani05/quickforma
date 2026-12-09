import { describe, it, expect } from 'vitest';
import { generateMathSprintQuestion } from '../../src/utils/mindGenerators';
import type { MindDifficulty } from '../../src/types/mind';

/** Independent evaluator for the question text (precedence: ², ×/÷, then +/−; "N% of M"). */
function evaluate(text: string): number {
  const pct = /^(\d+)% of (\d+)$/.exec(text);
  if (pct) return (Number(pct[1]) / 100) * Number(pct[2]);
  const sq = /^(\d+)²$/.exec(text);
  if (sq) return Number(sq[1]) ** 2;
  const js = text.replace(/×/g, '*').replace(/÷/g, '/');
  if (!/^[\d+\-*/ ]+$/.test(js)) throw new Error(`Unexpected question text: ${text}`);
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${js});`)() as number;
}

describe('mental math sprint: every answer is the true value of its question', () => {
  for (const d of ['easy', 'medium', 'hard', 'expert'] as MindDifficulty[]) {
    it(`${d}: answer equals the evaluated question, is a whole number, and never negative`, () => {
      const seen = new Set<string>();
      for (let i = 0; i < 4000; i++) {
        const q = generateMathSprintQuestion(d, i);
        const v = evaluate(q.text);
        expect(v, q.text).toBe(q.answer);
        expect(Number.isInteger(q.answer), q.text).toBe(true);
        expect(q.answer, q.text).toBeGreaterThan(0);
        seen.add(q.text);
        if (q.explanation) expect(q.explanation, q.text).toContain(String(q.answer));
      }
      // real variety, not a handful of repeating questions
      expect(seen.size).toBeGreaterThan(d === 'easy' ? 80 : 150);
    });
  }
});
