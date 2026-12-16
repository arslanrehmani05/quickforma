import type { Rng } from './rng';
import { randInt } from './rng';

export interface ComparisonTrial {
  exprA: string;
  valA: number;
  exprB: string;
  valB: number;
  correctAnswer: 'A' | 'B' | 'equal';
  explanation: string;
}

/** Share of trials in which the two values really are equal (so the "Equal" button is sometimes right). */
export const EQUAL_SHARE = 0.12;

const answerFor = (valA: number, valB: number): ComparisonTrial['correctAnswer'] =>
  Math.abs(valA - valB) < 1e-9 ? 'equal' : valA > valB ? 'A' : 'B';

const finish = (exprA: string, valA: number, exprB: string, valB: number, explanation: string): ComparisonTrial => ({
  exprA, valA, exprB, valB, correctAnswer: answerFor(valA, valB), explanation,
});

/** One Number Comparison trial: fractions, percentages, a product against a round number, or a root against a decimal. */
export function generateComparisonTrial(rng: Rng = Math.random): ComparisonTrial {
  const type = randInt(rng, 0, 3);
  const wantEqual = rng() < EQUAL_SHARE;

  if (type === 0) {
    // a/b against c/d
    const b = randInt(rng, 5, 19);
    const a = randInt(rng, 1, b - 2);
    if (wantEqual) {
      const k = randInt(rng, 2, 3);
      const exprB = `${a * k} / ${b * k}`;
      return finish(`${a} / ${b}`, a / b, exprB, (a * k) / (b * k), `${a} / ${b} and ${exprB} are the same fraction (both ${(a / b).toFixed(3)})`);
    }
    const d = b + (rng() < 0.5 ? 2 : -2);
    let c = Math.max(1, Math.round(a * (d / b)) + (rng() < 0.5 ? 1 : -1));
    if (c * b === a * d) c += 1; // never equal by accident
    return finish(`${a} / ${b}`, a / b, `${c} / ${d}`, c / d, `${a} / ${b} = ${(a / b).toFixed(3)}, ${c} / ${d} = ${(c / d).toFixed(3)}`);
  }

  if (type === 1) {
    // P1% of N1 against P2% of N2
    const p1 = 10 + randInt(rng, 0, 7) * 5; // 10 to 45
    const n1 = 60 + randInt(rng, 0, 9) * 10;
    const valA = (p1 / 100) * n1;
    if (wantEqual) {
      const options = [10, 15, 20, 25, 30, 40, 50, 60].filter((p) => p !== p1 && (p1 * n1) % p === 0 && (p1 * n1) / p >= 10);
      if (options.length) {
        const p2 = options[randInt(rng, 0, options.length - 1)];
        const n2 = (p1 * n1) / p2;
        return finish(`${p1}% of ${n1}`, valA, `${p2}% of ${n2}`, (p2 / 100) * n2, `${p1}% of ${n1} = ${valA.toFixed(1)} and ${p2}% of ${n2} = ${((p2 / 100) * n2).toFixed(1)}`);
      }
    }
    const p2 = p1 + (rng() < 0.5 ? 10 : p1 > 10 ? -10 : 10); // never 0%
    let n2 = Math.max(10, Math.round((p1 * n1) / p2) + (rng() < 0.5 ? 10 : -10));
    if (p2 * n2 === p1 * n1) n2 += 10;
    const valB = (p2 / 100) * n2;
    return finish(`${p1}% of ${n1}`, valA, `${p2}% of ${n2}`, valB, `${p1}% of ${n1} = ${valA.toFixed(1)}, ${p2}% of ${n2} = ${valB.toFixed(1)}`);
  }

  if (type === 2) {
    // a product against a round number
    const n = randInt(rng, 12, 26);
    const mult = randInt(rng, 15, 24);
    const valA = n * mult;
    let valB: number;
    if (wantEqual && valA % 10 === 0) valB = valA;
    else {
      valB = Math.round((valA + (randInt(rng, 0, 29) - 15)) / 10) * 10;
      if (valB === valA) valB += 10;
    }
    return finish(`${n} × ${mult}`, valA, `${valB}`, valB, `${n} × ${mult} = ${valA}, compare to ${valB}`);
  }

  // a square root against a decimal
  if (wantEqual) {
    const root = randInt(rng, 6, 9);
    return finish(`√${root * root}`, root, `${root.toFixed(1)}`, root, `√${root * root} = ${root}, the same as ${root.toFixed(1)}`);
  }
  const sq = randInt(rng, 30, 89);
  const valA = Math.sqrt(sq);
  const valB = Math.round(valA * 10) / 10 + (rng() < 0.5 ? 0.3 : -0.3);
  const shown = Math.round(valB * 10) / 10;
  return finish(`√${sq}`, valA, shown.toFixed(1), shown, `√${sq} ≈ ${valA.toFixed(2)}, compare to ${shown.toFixed(2)}`);
}
