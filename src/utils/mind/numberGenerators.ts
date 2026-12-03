/**
 * Number Sense and Number Patterns generators: random parameters for every family, answers computed exactly,
 * distractors from typical mistakes. Number Sense asks for a judgment (compare, estimate, bound) rather than a calculation.
 */
import type { MindDifficulty, NumberSenseQuestion, PatternQuestion } from '../../types/mind';
import { Rng, randInt, pick, shuffle, gcd } from './rng';

// =================================================================== Number Sense
function ns(prompt: string, correct: string, wrong: string[], family: string, explanation: string, rng: Rng): NumberSenseQuestion | null {
  const w = [...new Set(wrong.filter((x) => x !== correct))];
  if (!w.length) return null;
  const options = shuffle(rng, [correct, ...w.slice(0, 3)]);
  return { prompt, options, correctIndex: options.indexOf(correct), family, explanation };
}
const fmt = (x: number, d = 2) => Number(x.toFixed(d)).toString();
function randFrac(rng: Rng, maxDen: number): [number, number] {
  for (;;) { const d = randInt(rng, 3, maxDen), n = randInt(rng, 1, d - 1); if (gcd(n, d) === 1) return [n, d]; }
}

const nsEasy = [
  (rng: Rng) => { // fraction vs decimal
    const [n, d] = randFrac(rng, 12); const v = n / d; let dec = Number((v + (rng() < 0.5 ? -1 : 1) * randInt(rng, 3, 12) / 100).toFixed(2));
    if (dec <= 0 || dec >= 1 || Math.abs(dec - v) < 0.02) dec = Number((v > 0.5 ? v - 0.1 : v + 0.1).toFixed(2));
    const big = v > dec ? `${n}/${d}` : `${dec}`;
    return ns(`Which is larger?`, big, [v > dec ? `${dec}` : `${n}/${d}`], 'fraction_vs_decimal_easy', `${n}/${d} ≈ ${fmt(v, 3)}, compared with ${dec}.`, rng);
  },
  (rng: Rng) => { // estimate a product
    const a = randInt(rng, 11, 99), b = randInt(rng, 11, 99), p = a * b;
    const r = Math.round(a / 10) * 10 * Math.round(b / 10) * 10;
    return ns(`Without calculating exactly, ${a} × ${b} is closest to:`, r.toLocaleString('en-US'), [(r * 10).toLocaleString('en-US'), Math.round(r / 10).toLocaleString('en-US'), (a + b).toLocaleString('en-US')],
      'product_estimate_easy', `Round to ${Math.round(a / 10) * 10} × ${Math.round(b / 10) * 10} = ${r.toLocaleString('en-US')} (the exact answer is ${p.toLocaleString('en-US')}).`, rng);
  },
  (rng: Rng) => { // halfway
    const a = randInt(rng, 2, 60) * 2, gap = randInt(rng, 5, 60) * 2, b = a + gap, m = (a + b) / 2;
    return ns(`What number is exactly halfway between ${a} and ${b}?`, `${m}`, [`${m + 2}`, `${gap / 2}`, `${m - 4}`], 'midpoint_easy', `Halfway is the average: (${a} + ${b}) ÷ 2 = ${m}.`, rng);
  },
  (rng: Rng) => { // which percent is larger
    const a = randInt(rng, 10, 60), na = randInt(rng, 40, 400), b = randInt(rng, 10, 60), nb = randInt(rng, 40, 400);
    const va = a * na / 100, vb = b * nb / 100; if (Math.abs(va - vb) < Math.max(va, vb) * 0.08) return null;
    return ns(`Which is larger?`, va > vb ? `${a}% of ${na}` : `${b}% of ${nb}`, [va > vb ? `${b}% of ${nb}` : `${a}% of ${na}`], 'percent_compare_easy', `${a}% of ${na} = ${fmt(va, 1)}; ${b}% of ${nb} = ${fmt(vb, 1)}.`, rng);
  },
];
const nsMedium = [
  (rng: Rng) => { // percent estimation
    const p = pick(rng, [9, 11, 12, 18, 19, 21, 24, 26, 31, 32, 49, 51]), N = randInt(rng, 12, 98) * 10, v = (p * N) / 100;
    const est = Math.round(v / 5) * 5;
    return ns(`About how much is ${p}% of ${N}?`, `About ${est}`, [`About ${Math.round(v * 2 / 5) * 5}`, `About ${Math.max(5, Math.round(v / 2 / 5) * 5)}`, `About ${Math.round((v + N * 0.1) / 5) * 5}`],
      'percent_estimate', `${p}% is close to ${p < 15 ? '10%' : p < 28 ? '25%' : p < 40 ? '33%' : '50%'}; the exact value is ${fmt(v, 1)}, so about ${est}.`, rng);
  },
  (rng: Rng) => { // fraction benchmark
    const [n, d] = randFrac(rng, 15); const v = n / d;
    const marks: [string, number][] = [['1/4', 0.25], ['1/3', 1 / 3], ['1/2', 0.5], ['2/3', 2 / 3], ['3/4', 0.75]];
    const sorted = [...marks].sort((x, y) => Math.abs(x[1] - v) - Math.abs(y[1] - v));
    if (Math.abs(sorted[0][1] - v) * 2 > Math.abs(sorted[1][1] - v)) return null; // must be clearly closest
    return ns(`${n}/${d} is closest to which benchmark?`, sorted[0][0], sorted.slice(1, 4).map((s) => s[0]), 'fraction_benchmark', `${n}/${d} ≈ ${fmt(v, 3)}, nearest to ${sorted[0][0]} (${fmt(sorted[0][1], 3)}).`, rng);
  },
  (rng: Rng) => { // compare products
    const a = randInt(rng, 12, 60), b = randInt(rng, 12, 60), c = a + randInt(rng, -6, 6), d = b + randInt(rng, -6, 6);
    if (a * b === c * d || c < 10 || d < 10) return null;
    return ns(`Which product is larger?`, a * b > c * d ? `${a} × ${b}` : `${c} × ${d}`, [a * b > c * d ? `${c} × ${d}` : `${a} × ${b}`], 'product_compare', `${a} × ${b} = ${a * b}; ${c} × ${d} = ${c * d}.`, rng);
  },
  (rng: Rng) => { // largest of fraction, decimal, percent
    const vals = [0, 1, 2].map(() => randInt(rng, 15, 90) / 100);
    if (new Set(vals.map((v) => Math.round(v * 100))).size < 3) return null;
    const [n, d] = (() => { for (;;) { const dd = randInt(rng, 3, 12), nn = Math.round(vals[0] * dd); if (nn > 0 && nn < dd) return [nn, dd]; } })();
    const items: [string, number][] = [[`${n}/${d}`, n / d], [`${fmt(vals[1])}`, vals[1]], [`${Math.round(vals[2] * 100)}%`, vals[2]]];
    if (new Set(items.map((i) => Math.round(i[1] * 1000))).size < 3) return null;
    const best = [...items].sort((x, y) => y[1] - x[1])[0];
    return ns(`Which is the largest?`, best[0], items.filter((i) => i !== best).map((i) => i[0]), 'mixed_compare', items.map((i) => `${i[0]} = ${fmt(i[1], 3)}`).join('; ') + '.', rng);
  },
];
const nsHard = [
  (rng: Rng) => { // close fractions
    const [a, b] = randFrac(rng, 15), [c, d] = randFrac(rng, 15);
    const diff = Math.abs(a / b - c / d); if (diff === 0 || diff > 0.06) return null;
    return ns(`Which fraction is larger?`, a / b > c / d ? `${a}/${b}` : `${c}/${d}`, [a / b > c / d ? `${c}/${d}` : `${a}/${b}`], 'close_fractions',
      `Cross-multiply: ${a} × ${d} = ${a * d} and ${c} × ${b} = ${c * b}, so ${a * d > c * b ? `${a}/${b}` : `${c}/${d}`} is larger (${fmt(a / b, 3)} vs ${fmt(c / d, 3)}).`, rng);
  },
  (rng: Rng) => { // up then down by the same percent
    const p = pick(rng, [10, 20, 25, 30, 40, 50]); const net = -(p * p) / 100;
    return ns(`A price rises ${p}% and then falls ${p}%. Compared with the start, it is now:`, `${fmt(-net, 1)}% lower`, ['Unchanged', `${fmt(-net, 1)}% higher`, `${p / 2}% lower`], 'percent_round_trip',
      `×${1 + p / 100} then ×${1 - p / 100} = ×${fmt((1 + p / 100) * (1 - p / 100), 4)}, a ${fmt(-net, 1)}% drop. The fall is taken from a larger amount.`, rng);
  },
  (rng: Rng) => { // order of magnitude: which powers of ten bracket the product
    const a = randInt(rng, 120, 9800), b = randInt(rng, 120, 980), p = a * b; const e = Math.floor(Math.log10(p));
    const r = (k: number) => `${(10 ** k).toLocaleString('en-US')} and ${(10 ** (k + 1)).toLocaleString('en-US')}`;
    return ns(`${a.toLocaleString('en-US')} × ${b} lies between:`, r(e), [r(e - 1), r(e + 1), r(e - 2)], 'order_of_magnitude',
      `${a.toLocaleString('en-US')} × ${b} = ${p.toLocaleString('en-US')}, which has ${e + 1} digits, so it is between ${r(e)}.`, rng);
  },
  (rng: Rng) => { // discount stacking
    const a = pick(rng, [10, 20, 25, 30]), b = pick(rng, [10, 15, 20, 25]); const total = 100 - (100 - a) * (100 - b) / 100;
    return ns(`A store takes ${a}% off, then another ${b}% off the reduced price. The total discount is:`, `${fmt(total, 1)}%`, [`${a + b}%`, `${fmt(total - 5, 1)}%`, `${Math.max(a, b)}%`], 'stacked_discount',
      `You pay ${100 - a}% × ${100 - b}% = ${fmt((100 - a) * (100 - b) / 100, 1)}% of the price, so the discount is ${fmt(total, 1)}%, less than ${a + b}%.`, rng);
  },
];
const nsExpert = [
  (rng: Rng) => { // square-root bounds
    let k = randInt(rng, 20, 500); while (Number.isInteger(Math.sqrt(k))) k++;
    const lo = Math.floor(Math.sqrt(k));
    return ns(`√${k} lies between which two whole numbers?`, `${lo} and ${lo + 1}`, [`${lo - 1} and ${lo}`, `${lo + 1} and ${lo + 2}`, `${Math.floor(k / 2)} and ${Math.floor(k / 2) + 1}`], 'sqrt_bounds',
      `${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) ** 2}; ${k} is between them.`, rng);
  },
  (rng: Rng) => { // n/(n+1) structure
    const n = randInt(rng, 7, 300), k = randInt(rng, 1, 9);
    return ns(`Which is larger?`, `${n + k}/${n + k + 1}`, [`${n}/${n + 1}`], 'structural_fraction', `Both are 1 minus a small piece: 1/${n + 1} versus 1/${n + k + 1}. The second piece is smaller, so ${n + k}/${n + k + 1} is closer to 1.`, rng);
  },
  (rng: Rng) => { // growth compounding
    const r = pick(rng, [5, 8, 10, 12, 15, 20]), y = pick(rng, [2, 3]); const c = ((1 + r / 100) ** y - 1) * 100;
    return ns(`Which is more: growing ${r}% a year for ${y} years, or a single ${r * y}% increase?`, `${r}% a year for ${y} years (${fmt(c, 1)}% in total)`, [`A single ${r * y}% increase`, 'They are exactly equal'], 'compound_vs_simple',
      `Each year's growth also applies to the earlier growth: 1.${String(r).padStart(2, '0')}^${y} = ${fmt(1 + c / 100, 4)}, a ${fmt(c, 1)}% total increase.`, rng);
  },
  (rng: Rng) => { // impossible result
    const n = randInt(rng, 20, 60) * 10, a = randInt(rng, Math.round(n * 0.55), Math.round(n * 0.8)), b = randInt(rng, Math.round(n * 0.4), n - 10);
    if (a + b <= n) return null;
    const ok1 = `${randInt(rng, 10, 90)}% of the ${n} answered yes`;
    const ok2 = `The average score was ${randInt(rng, 55, 95)} out of 100`;
    const bad = `${a} of the ${n} chose option A and ${b} chose option B (each person chose one option)`;
    return ns(`A survey of ${n} people reports four results. Which one must contain an error?`, bad, [ok1, ok2, `${randInt(rng, 2, n / 4)} people skipped the question`], 'impossible_result',
      `${a} + ${b} = ${a + b}, more than the ${n} people asked, which is impossible if each person chose exactly one option.`, rng);
  },
];

export function generateNumberSense(difficulty: MindDifficulty, rng: Rng = Math.random): NumberSenseQuestion {
  const fam = { easy: nsEasy, medium: nsMedium, hard: nsHard, expert: nsExpert }[difficulty];
  for (let i = 0; i < 300; i++) { const q = pick(rng, fam)(rng); if (q && new Set(q.options).size === q.options.length) return q; }
  throw new Error('number sense generator failed');
}

// =================================================================== Number Patterns
function pat(terms: number[], answer: number, wrong: number[], family: string, explanation: string, rng: Rng): PatternQuestion | null {
  if (terms.some((t) => !Number.isInteger(t) || t < 0 || t > 99999) || !Number.isInteger(answer) || answer < 0) return null;
  const w = [...new Set(wrong.filter((x) => Number.isInteger(x) && x >= 0 && x !== answer))];
  let bump = 1;
  while (w.length < 3) { if (!w.includes(answer + bump) && answer + bump !== answer) w.push(answer + bump); bump = bump > 0 ? -bump : -bump + 1; }
  return { sequenceText: `${terms.join(', ')}, ?`, answer, options: shuffle(rng, [answer, ...w.slice(0, 3)]), family, explanation };
}
const seq = (n: number, f: (i: number, prev: number[]) => number) => { const a: number[] = []; for (let i = 0; i < n; i++) a.push(f(i, a)); return a; };

const patEasy = [
  (rng: Rng) => { const s = randInt(rng, 1, 40), d = randInt(rng, 2, 12), n = randInt(rng, 4, 5); const t = seq(n + 1, (i) => s + i * d);
    return pat(t.slice(0, n), t[n], [t[n] + d, t[n] - 1, t[n] + 1], 'add_constant', `Each term adds ${d}.`, rng); },
  (rng: Rng) => { const d = randInt(rng, 2, 11), n = randInt(rng, 4, 5), s = d * (n + 1) + randInt(rng, 5, 60); const t = seq(n + 1, (i) => s - i * d);
    return pat(t.slice(0, n), t[n], [t[n] - d, t[n] + d, t[n] + 1], 'subtract_constant', `Each term subtracts ${d}.`, rng); },
  (rng: Rng) => { const r = pick(rng, [2, 3]), s = randInt(rng, 1, 6), n = 4; const t = seq(n + 1, (i) => s * r ** i);
    return pat(t.slice(0, n), t[n], [t[n - 1] + r, t[n - 1] * (r + 1), t[n] + t[n - 1]], 'multiply_constant', `Each term is multiplied by ${r}.`, rng); },
  (rng: Rng) => { const o = randInt(rng, 0, 3), n = 5; const t = seq(n + 1, (i) => (i + 1 + o) ** 2);
    return pat(t.slice(0, n), t[n], [t[n] - 1, t[n - 1] + (t[n - 1] - t[n - 2]), (n + 1 + o) * 2], 'squares', `These are the squares ${1 + o}², ${2 + o}², ${3 + o}², …, so next is ${n + 1 + o}² = ${t[n]}.`, rng); },
];
const patMedium = [
  (rng: Rng) => { const s = randInt(rng, 5, 40), a = randInt(rng, 3, 9), b = randInt(rng, 1, a - 1), n = randInt(rng, 5, 6); const t = seq(n + 1, (i, p) => (i === 0 ? s : p[i - 1] + (i % 2 ? a : -b)));
    return pat(t.slice(0, n), t[n], [t[n - 1] + (n % 2 ? -b : a), t[n] + a, t[n] - b - 1], 'alternating_steps', `The steps alternate: +${a}, −${b}, +${a}, −${b}, …`, rng); },
  (rng: Rng) => { const s = randInt(rng, 1, 30), a = randInt(rng, 2, 8), b = randInt(rng, 2, 8), n = 6; const t = seq(n + 1, (i) => (i % 2 === 0 ? s + (i / 2) * a : s + 50 + ((i - 1) / 2) * b));
    if (a === b) return null;
    return pat(t.slice(0, n), t[n], [t[n - 1] + b, t[n] + a, t[n - 2] + b], 'interleaved', `Two sequences take turns: positions 1, 3, 5 add ${a} each time; positions 2, 4, 6 add ${b}.`, rng); },
  (rng: Rng) => { const s = randInt(rng, 1, 20), d0 = randInt(rng, 1, 5), n = 5; const t = seq(n + 1, (i, p) => (i === 0 ? s : p[i - 1] + d0 + (i - 1)));
    return pat(t.slice(0, n), t[n], [t[n - 1] + d0 + n - 2, t[n] + 1, t[n] + 2], 'growing_steps', `The step grows by 1 each time: +${d0}, +${d0 + 1}, +${d0 + 2}, …`, rng); },
  (rng: Rng) => { const s = randInt(rng, 1, 6), m = pick(rng, [2, 3]), c = randInt(rng, 1, 5), n = 5; const t = seq(n + 1, (i, p) => (i === 0 ? s : p[i - 1] * m + c));
    return pat(t.slice(0, n), t[n], [t[n - 1] * m, t[n - 1] + (t[n - 1] - t[n - 2]), t[n] - c - 1], 'multiply_add', `Each term is the previous one × ${m}, then + ${c}.`, rng); },
];
const patHard = [
  (rng: Rng) => { const a = randInt(rng, 1, 3), b = randInt(rng, -3, 5), c = randInt(rng, 0, 20), n = 6; const t = seq(n + 1, (i) => a * (i + 1) ** 2 + b * (i + 1) + c);
    const d = t.slice(1).map((x, i) => x - t[i]);
    return pat(t.slice(0, n), t[n], [t[n - 1] + d[n - 2], t[n] + 2 * a, t[n] - 2 * a], 'second_difference', `The gaps are ${d.slice(0, n - 1).join(', ')}: they grow by ${2 * a} each time, so the next gap is ${d[n - 1]}.`, rng); },
  (rng: Rng) => { const s = randInt(rng, 1, 10), d = randInt(rng, 1, 4), n = 6; const t = seq(n + 1, (i, p) => (i === 0 ? s : p[i - 1] + d * 2 ** (i - 1)));
    return pat(t.slice(0, n), t[n], [t[n - 1] + d * 2 ** (n - 2), t[n - 1] * 2, t[n] + d], 'doubling_steps', `The gaps double each time: ${t.slice(1, n).map((x, i) => x - t[i]).join(', ')}, so the next gap is ${d * 2 ** (n - 1)}.`, rng); },
  (rng: Rng) => { const o = randInt(rng, 0, 3), k = randInt(rng, 0, 9), n = 5; const t = seq(n + 1, (i) => (i + 1 + o) ** 3 + k);
    return pat(t.slice(0, n), t[n], [t[n] - 1, (n + 1 + o) ** 2 + k, t[n - 1] + (t[n - 1] - t[n - 2])], 'cubes', `These are cubes plus ${k}: ${1 + o}³ + ${k}, ${2 + o}³ + ${k}, …, so next is ${n + 1 + o}³ + ${k} = ${t[n]}.`, rng); },
  (rng: Rng) => { const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71]; const s = randInt(rng, 0, 12), n = 6, add = randInt(rng, 0, 1) * randInt(rng, 1, 10); const t = primes.slice(s, s + n + 1).map((p) => p + add);
    return pat(t.slice(0, n), t[n], [t[n] - 2, t[n] + 2, t[n - 1] + 2], 'primes', add ? `These are prime numbers plus ${add}; the next prime after ${primes[s + n - 1]} is ${primes[s + n]}, so ${primes[s + n]} + ${add} = ${t[n]}.` : `These are consecutive prime numbers; the next prime after ${t[n - 1]} is ${t[n]}.`, rng); },
];
const patExpert = [
  (rng: Rng) => { const a = randInt(rng, 1, 9), b = randInt(rng, 1, 12), n = randInt(rng, 6, 7); const t = seq(n + 1, (i, p) => (i === 0 ? a : i === 1 ? b : p[i - 1] + p[i - 2]));
    return pat(t.slice(0, n), t[n], [t[n - 1] * 2, t[n - 1] + t[n - 3], t[n] + 1], 'sum_of_previous_two', `Each term is the sum of the two before it: ${t[n - 2]} + ${t[n - 1]} = ${t[n]}.`, rng); },
  (rng: Rng) => { const a = randInt(rng, 1, 8), b = randInt(rng, 1, 9), c = randInt(rng, 1, 5), n = 6; const t = seq(n + 1, (i, p) => (i === 0 ? a : i === 1 ? b : p[i - 1] + p[i - 2] + c));
    return pat(t.slice(0, n), t[n], [t[n - 1] + t[n - 2], t[n] + c, t[n - 1] * 2], 'sum_plus_constant', `Each term is the sum of the two before it plus ${c}: ${t[n - 2]} + ${t[n - 1]} + ${c} = ${t[n]}.`, rng); },
  (rng: Rng) => { const s = randInt(rng, 2, 15), k = randInt(rng, 1, 6), n = 6; const t = seq(n + 1, (i, p) => (i === 0 ? s : i % 2 ? p[i - 1] * 2 : p[i - 1] - k));
    return pat(t.slice(0, n), t[n], [n % 2 ? t[n - 1] - k : t[n - 1] * 2, t[n] + k, t[n - 1] * 2 - k], 'alternate_double_subtract', `The rule alternates: ×2, then −${k}, then ×2, then −${k}, …`, rng); },
  (rng: Rng) => { const n = 6, o = randInt(rng, 1, 4); const t = seq(n + 1, (i) => (i + o) * (i + o + 1));
    return pat(t.slice(0, n), t[n], [(n + o) ** 2, t[n] - 2, t[n - 1] + (t[n - 1] - t[n - 2])], 'consecutive_products', `Each term is a product of consecutive numbers: ${o}×${o + 1}, ${o + 1}×${o + 2}, …, so next is ${n + o}×${n + o + 1} = ${t[n]}.`, rng); },
  (rng: Rng) => { const a = randInt(rng, 2, 30), g = randInt(rng, 1, 4), n = 7; const t = seq(n + 1, (i, p) => (i < 3 ? [a, a + g, a + 2 * g + 1][i] : p[i - 1] + p[i - 2] - p[i - 3] + 1));
    return pat(t.slice(0, n), t[n], [t[n - 1] + t[n - 2], t[n] + 1, t[n] - 1], 'growing_steps_expert', `The gaps are ${t.slice(1, n).map((x, i) => x - t[i]).join(', ')}: each gap is one more than the gap two places before it, so the next gap is ${t[n] - t[n - 1]}.`, rng); },
];

export function generatePattern(difficulty: MindDifficulty, rng: Rng = Math.random): PatternQuestion {
  const fam = { easy: patEasy, medium: patMedium, hard: patHard, expert: patExpert }[difficulty];
  for (let i = 0; i < 300; i++) { const q = pick(rng, fam)(rng); if (q && new Set(q.options).size === 4) return q; }
  throw new Error('pattern generator failed');
}
