/**
 * Probability Challenge question generator. Every question has random parameters and an exact answer computed from the formula;
 * wrong options come from the classic mistakes (ignoring the base rate, adding instead of multiplying, forgetting "without replacement").
 */
import type { MindDifficulty, ProbabilityQuestion } from '../../types/mind';
import { Rng, randInt, pick, shuffle, frac, gcd } from './rng';

const fmtP = (p: number) => {
  const v = Math.round(p * 1000) / 10;
  return `${Number.isInteger(v) ? v.toFixed(0) : v.toFixed(1)}%`;
};
/** Fraction label when it is short and exact, e.g. "1/6 (16.7%)". */
const fmtF = (n: number, d: number) => {
  const g = gcd(n, d) || 1;
  return d / g <= 64 ? `${frac(n, d)} (${fmtP(n / d)})` : fmtP(n / d);
};

function build(prompt: string, correct: string, wrong: string[], family: string, explanation: string, rng: Rng): ProbabilityQuestion | null {
  const uniq = [...new Set(wrong.filter((w) => w !== correct))];
  if (uniq.length < 3) return null;
  const options = shuffle(rng, [correct, ...uniq.slice(0, 3)]);
  return { prompt, options, correctIndex: options.indexOf(correct), family, explanation };
}
const choose = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };

// ------------------------------------------------------------------ easy
function urnSingle(rng: Rng) {
  const colors = shuffle(rng, ['red', 'blue', 'green', 'yellow']).slice(0, randInt(rng, 2, 3));
  const counts = colors.map(() => randInt(rng, 2, 9));
  const total = counts.reduce((a, b) => a + b, 0);
  const k = randInt(rng, 0, colors.length - 1);
  const list = colors.map((c, i) => `${counts[i]} ${c}`).join(', ').replace(/, ([^,]*)$/, ' and $1');
  const other = total - counts[k];
  return build(`A bag holds ${list} marbles. You draw one marble at random. What is the probability it is ${colors[k]}?`,
    fmtF(counts[k], total), [fmtF(other, total), other ? fmtF(counts[k], other + counts[k] + colors.length) : fmtP(0.5), fmtF(1, colors.length), counts[k] < other ? `${frac(counts[k], other)} (${fmtP(counts[k] / other)})` : fmtP(counts[k] / total / 2)],
    'urn_single', `${counts[k]} of the ${total} marbles are ${colors[k]}, so the probability is ${counts[k]}/${total} = ${fmtP(counts[k] / total)}.`, rng);
}
function dieEvent(rng: Rng) {
  const evs = [
    { t: 'an even number', f: (x: number) => x % 2 === 0 }, { t: 'an odd number', f: (x: number) => x % 2 === 1 },
    { t: 'a prime number', f: (x: number) => [2, 3, 5].includes(x) }, { t: 'a multiple of 3', f: (x: number) => x % 3 === 0 },
    ...[2, 3, 4].map((k) => ({ t: `a number greater than ${k}`, f: (x: number) => x > k })),
    ...[2, 4].map((k) => ({ t: `a number less than ${k}`, f: (x: number) => x < k })),
    { t: 'a 1 or a 6', f: (x: number) => x === 1 || x === 6 },
  ];
  const e = pick(rng, evs);
  const hits = [1, 2, 3, 4, 5, 6].filter(e.f);
  return build(`You roll one fair six-sided die. What is the probability of rolling ${e.t}?`, fmtF(hits.length, 6),
    [fmtF(6 - hits.length, 6), fmtF(hits.length + 1, 6), fmtF(1, 6), fmtF(Math.max(1, hits.length - 1), 6), fmtF(hits.length, 12)],
    'die_event', `The outcomes that count are ${hits.join(', ')}: ${hits.length} of the 6 equally likely faces, so ${frac(hits.length, 6)} = ${fmtP(hits.length / 6)}.`, rng);
}
function cardEvent(rng: Rng) {
  const evs = [
    { t: 'a heart', n: 13, why: 'There are 13 hearts' }, { t: 'a face card (jack, queen or king)', n: 12, why: 'There are 12 face cards (3 in each of the 4 suits)' },
    { t: 'an ace', n: 4, why: 'There are 4 aces' }, { t: 'a red card', n: 26, why: 'Half of the deck, 26 cards, is red' },
    { t: 'a king or a queen', n: 8, why: 'There are 4 kings and 4 queens' }, { t: 'a black ace', n: 2, why: 'There are 2 black aces' },
    { t: 'a number card from 2 to 10', n: 36, why: 'Each suit has 9 number cards from 2 to 10, so 36 in total' },
  ];
  const e = pick(rng, evs);
  return build(`You draw one card from a well-shuffled standard 52-card deck. What is the probability it is ${e.t}?`, fmtF(e.n, 52),
    [fmtF(52 - e.n, 52), fmtF(e.n, 48), fmtF(1, 13), fmtF(1, 4), fmtF(e.n + 4, 52)].filter((x) => x !== fmtF(e.n, 52)),
    'card_event', `${e.why} out of 52, so ${frac(e.n, 52)} = ${fmtP(e.n / 52)}.`, rng);
}

// ------------------------------------------------------------------ medium
function complementRule(rng: Rng) {
  if (rng() < 0.5) {
    const n = randInt(rng, 2, 5);
    const p = 1 - 1 / 2 ** n;
    return build(`A fair coin is flipped ${n} times. What is the probability of getting at least one head?`, fmtF(2 ** n - 1, 2 ** n),
      [fmtF(n, 2 ** n), fmtF(2 ** n - 2, 2 ** n), fmtF(1, 2), fmtF(1, 2 ** n)], 'complement_coins',
      `It is easier to find the chance of no heads at all: (1/2)^${n} = 1/${2 ** n}. "At least one head" is everything else: 1 − 1/${2 ** n} = ${fmtP(p)}.`, rng);
  }
  const n = randInt(rng, 2, 4);
  const p = 1 - (5 / 6) ** n;
  return build(`You roll a fair die ${n} times. What is the probability of rolling at least one six?`, fmtP(p),
    [fmtP(n / 6), fmtP((1 / 6) ** n), fmtP((5 / 6) ** n), fmtP(1 / 6)], 'complement_dice',
    `The chance of no six on one roll is 5/6, so no six in ${n} rolls is (5/6)^${n} = ${fmtP((5 / 6) ** n)}. At least one six is the rest: 1 − ${fmtP((5 / 6) ** n)} = ${fmtP(p)}. Adding 1/6 ${n} times (${fmtP(n / 6)}) overcounts the rolls with more than one six.`, rng);
}
function withoutReplacement(rng: Rng) {
  const r = randInt(rng, 3, 12), b = randInt(rng, 3, 12), t = r + b;
  const p = (r / t) * ((r - 1) / (t - 1));
  return build(`A box holds ${r} red and ${b} blue tokens. You draw two tokens without putting the first back. What is the probability both are red?`,
    fmtP(p), [fmtP((r / t) ** 2), fmtP(r / t), fmtP((r / t) * (r / (t - 1))), fmtP(2 * r / t / 2 * ((r - 1) / t))],
    'without_replacement', `First draw: ${r}/${t}. After a red is removed, ${r - 1} reds remain among ${t - 1} tokens: ${r - 1}/${t - 1}. Multiply: (${r}/${t}) × (${r - 1}/${t - 1}) = ${fmtP(p)}. Using ${r}/${t} twice (${fmtP((r / t) ** 2)}) would treat the draws as if the first token went back.`, rng);
}
function diceSum(rng: Rng) {
  const s = randInt(rng, 3, 11);
  const ways: string[] = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) ways.push(`${a}+${b}`);
  return build(`Two fair dice are rolled. What is the probability their sum is exactly ${s}?`, fmtF(ways.length, 36),
    [fmtF(1, 11), fmtF(ways.length, 21), fmtF(Math.max(1, ways.length - 1), 36), fmtF(ways.length + 1, 36), fmtF(1, 6)],
    'dice_sum', `There are 36 equally likely outcomes. ${ways.length} of them add to ${s} (${ways.join(', ')}), so ${frac(ways.length, 36)} = ${fmtP(ways.length / 36)}.`, rng);
}
function independentPair(rng: Rng) {
  const k = randInt(rng, 1, 6);
  const p = (1 / 6) * (1 / 2);
  const ev = pick(rng, [{ t: `the die shows ${k} and the coin lands heads`, n: 1, d: 12, why: `(1/6) × (1/2) = 1/12` },
    { t: 'the die shows an even number and the coin lands tails', n: 1, d: 4, why: '(3/6) × (1/2) = 1/4' },
    { t: `the die shows more than ${Math.min(k, 4)} and the coin lands heads`, n: 6 - Math.min(k, 4), d: 12, why: `(${6 - Math.min(k, 4)}/6) × (1/2) = ${frac(6 - Math.min(k, 4), 12)}` }]);
  void p;
  return build(`You roll a fair die and flip a fair coin. What is the probability that ${ev.t}?`, fmtF(ev.n, ev.d),
    [fmtF(ev.n * 2 + 1, ev.d * 2 > 12 ? ev.d * 2 : 12), fmtF(1, 2), fmtF(Math.min(ev.d - 1, ev.n * 2), ev.d), fmtF(ev.n + 1, ev.d)],
    'independent_events', `The die and the coin do not affect each other, so multiply their probabilities: ${ev.why} = ${fmtP(ev.n / ev.d)}.`, rng);
}

function bothDice(rng: Rng) {
  const k = randInt(rng, 2, 5);
  const hits = 7 - k; // faces >= k
  return build(`Two fair dice are rolled. What is the probability that both show ${k} or higher?`, fmtF(hits * hits, 36),
    [fmtF(hits, 6), fmtF(hits * 2, 12), fmtF(hits * hits - 1 > 0 ? hits * hits - 1 : 2, 36), fmtF(2 * hits - 1, 36), fmtF(hits, 36)].filter((x) => x !== fmtF(hits * hits, 36)),
    'independent_dice', `Each die shows ${k} or higher on ${hits} of its 6 faces (${hits}/6). The dice are independent, so multiply: (${hits}/6) × (${hits}/6) = ${frac(hits * hits, 36)} = ${fmtP((hits * hits) / 36)}.`, rng);
}

// ------------------------------------------------------------------ hard
function evComparison(rng: Rng) {
  for (let i = 0; i < 50; i++) {
    const pa = randInt(rng, 1, 9) / 10, pb = randInt(rng, 1, 9) / 10;
    const ga = randInt(rng, 2, 30) * 5, la = randInt(rng, 1, 20) * 5, gb = randInt(rng, 2, 30) * 5, lb = randInt(rng, 1, 20) * 5;
    const ea = pa * ga - (1 - pa) * la, eb = pb * gb - (1 - pb) * lb;
    if (Math.abs(ea - eb) < 2) continue;
    const m = (v: number) => `${v < 0 ? '−' : '+'}$${Math.abs(Math.round(v * 100) / 100).toFixed(2).replace(/\.00$/, '')}`;
    const correct = ea <= 0 && eb <= 0 ? 'Neither: both have zero or negative expected value' : ea > eb ? `Game A (expected value ${m(ea)} per play)` : `Game B (expected value ${m(eb)} per play)`;
    const wrong = [`Game A (expected value ${m(ea)} per play)`, `Game B (expected value ${m(eb)} per play)`, 'They have the same expected value', 'Neither: both have zero or negative expected value', `Game ${pa > pb ? 'A' : 'B'}, because it wins more often`];
    const q = build(`Game A: ${Math.round(pa * 100)}% chance to win $${ga}, otherwise you lose $${la}. Game B: ${Math.round(pb * 100)}% chance to win $${gb}, otherwise you lose $${lb}. Which game is better on average?`,
      correct, wrong, 'ev_comparison',
      `Expected value = chance of winning × prize − chance of losing × loss. A: ${pa} × ${ga} − ${Math.round((1 - pa) * 10) / 10} × ${la} = ${m(ea)}. B: ${pb} × ${gb} − ${Math.round((1 - pb) * 10) / 10} × ${lb} = ${m(eb)}.`, rng);
    if (q) return q;
  }
  return null;
}
function binomialExact(rng: Rng) {
  const n = randInt(rng, 3, 6), k = randInt(rng, 1, n - 1);
  const c = choose(n, k);
  return build(`A fair coin is flipped ${n} times. What is the probability of exactly ${k} head${k > 1 ? 's' : ''}?`, fmtF(c, 2 ** n),
    [fmtF(1, 2 ** n), fmtF(k, n), fmtF(1, 2), fmtF(c + 1, 2 ** n), fmtF(k, 2 ** n)].filter((x) => x !== fmtF(c, 2 ** n)),
    'binomial_exact', `There are 2^${n} = ${2 ** n} equally likely sequences. The number with exactly ${k} head${k > 1 ? 's' : ''} is "${n} choose ${k}" = ${c}. So ${c}/${2 ** n} = ${fmtP(c / 2 ** n)}.`, rng);
}
function conditionalTable(rng: Rng) {
  const groups = pick(rng, [
    { pop: 'employees', who: 'who', a: 'work remotely', b: 'use a company laptop', b1: 'uses a company laptop', it: 'they also' },
    { pop: 'customers', who: 'who', a: 'are loyalty members', b: 'bought something last month', b1: 'bought something last month', it: 'they also' },
    { pop: 'students', who: 'who', a: 'take the bus', b: 'live more than 5 miles away', b1: 'lives more than 5 miles away', it: 'they also' },
    { pop: 'orders', who: 'that', a: 'were shipped express', b: 'arrived early', b1: 'arrived early', it: 'it also' },
    { pop: 'survey respondents', who: 'who', a: 'own a car', b: 'commute over 30 minutes', b1: 'commutes over 30 minutes', it: 'they also' },
  ]);
  const n = randInt(rng, 10, 40) * 10;
  const aCount = randInt(rng, Math.round(n * 0.2), Math.round(n * 0.5));
  const both = randInt(rng, Math.round(aCount * 0.2), Math.round(aCount * 0.8));
  const bTotal = both + randInt(rng, Math.round((n - aCount) * 0.1), Math.round((n - aCount) * 0.6));
  return build(`Of ${n} ${groups.pop}, ${aCount} ${groups.a} and ${bTotal} ${groups.b}; ${both} of them ${both === 1 ? 'does' : 'do'} both. If you pick one of the ${groups.pop} ${groups.who} ${groups.a}, what is the probability ${groups.it} ${groups.b}?`,
    fmtF(both, aCount), [fmtF(both, n), fmtF(both, bTotal), fmtF(bTotal, n), fmtF(aCount, n)].filter((x) => x !== fmtF(both, aCount)),
    'conditional_probability', `Only the ${aCount} ${groups.pop} ${groups.who} ${groups.a} matter here. ${both} of them also ${groups.b}, so ${both}/${aCount} = ${fmtP(both / aCount)}. Dividing by all ${n} would answer a different question.`, rng);
}

// ------------------------------------------------------------------ expert
function bayes(rng: Rng) {
  const ctx = pick(rng, [
    { pop: 'card transactions', cond: 'fraudulent', test: 'A fraud filter', pos: 'flags', neg: 'legitimate' },
    { pop: 'emails', cond: 'spam', test: 'A spam filter', pos: 'flags', neg: 'genuine' },
    { pop: 'manufactured parts', cond: 'defective', test: 'An inspection camera', pos: 'rejects', neg: 'good' },
    { pop: 'login attempts', cond: 'attacks', test: 'A security system', pos: 'blocks', neg: 'genuine' },
    { pop: 'loan applications', cond: 'going to default', test: 'A risk model', pos: 'flags', neg: 'safe' },
    { pop: 'essays', cond: 'plagiarized', test: 'A plagiarism checker', pos: 'flags', neg: 'original' },
  ]);
  const base = pick(rng, [0.005, 0.01, 0.02, 0.03, 0.05, 0.1]);
  const sens = pick(rng, [0.8, 0.85, 0.9, 0.95, 0.99]);
  const fpr = pick(rng, [0.01, 0.02, 0.05, 0.08, 0.1]);
  const post = (sens * base) / (sens * base + fpr * (1 - base));
  const N = base < 0.01 ? 100000 : 10000;
  const trueCases = base * N, caught = sens * trueCases, falseAlarms = fpr * (N - trueCases);
  const n = (x: number) => Math.round(x).toLocaleString('en-US');
  return build(`${Math.round(base * 1000) / 10}% of ${ctx.pop} are ${ctx.cond}. ${ctx.test} ${ctx.pos} ${Math.round(sens * 100)}% of the ones that are ${ctx.cond}, and also ${ctx.pos} ${Math.round(fpr * 100)}% of the ${ctx.neg} ones. If an item is ${ctx.pos === 'rejects' ? 'rejected' : ctx.pos === 'blocks' ? 'blocked' : 'flagged'}, what is the chance it really is ${ctx.cond}?`,
    fmtP(post), [fmtP(sens), fmtP(1 - fpr), fmtP(base), fmtP(sens * base), fmtP(sens / (sens + fpr))].filter((x) => x !== fmtP(post)),
    'bayes_base_rate', `Picture ${n(N)} ${ctx.pop}: ${n(trueCases)} are ${ctx.cond} and ${n(caught)} of those are caught. Of the ${n(N - trueCases)} ${ctx.neg} ones, ${n(falseAlarms)} are caught by mistake. So ${n(caught)} of the ${n(caught + falseAlarms)} caught items are really ${ctx.cond}: ${fmtP(post)}. The low base rate is why this is far below ${Math.round(sens * 100)}%.`, rng);
}
function gamblersFallacy(rng: Rng) {
  const v = pick(rng, [
    () => { const k = randInt(rng, 4, 9); return { prompt: `A fair coin has landed heads ${k} times in a row. What is the probability the next flip is heads?`, c: '50%', w: [fmtP(1 / 2 ** (k + 1)), 'Less than 10%', 'More than 90%', '25%'], why: 'A coin has no memory: each flip is independent, so the chance stays 1/2 no matter what came before.' }; },
    () => { const k = randInt(rng, 6, 15); return { prompt: `A fair die has not shown a six in the last ${k} rolls. What is the probability the next roll is a six?`, c: fmtF(1, 6), w: [fmtP(1 - (5 / 6) ** (k + 1)), fmtP(Math.min(0.5, (k + 1) / 36)), fmtF(1, 2), 'Almost certain'], why: 'Each roll is independent. A six is not "due"; the chance is 1/6 on every roll.' }; },
    () => { const k = randInt(rng, 5, 10); return { prompt: `On a roulette wheel with 18 red, 18 black and 2 green pockets, black has come up ${k} times in a row. What is the probability the next spin is red?`, c: fmtF(18, 38), w: ['50%', 'More than 90%', fmtF(1, 2 ** k), fmtF(20, 38)], why: '18 of the 38 pockets are red on every spin. Past spins do not change the wheel.' }; },
  ])();
  return build(v.prompt, v.c, v.w, 'gamblers_fallacy', v.why, rng);
}
function expectedWait(rng: Rng) {
  const v = pick(rng, [
    { t: 'roll a fair die until you get a six', p: 1 / 6, ans: '6 rolls' , w: ['3 rolls', '3.5 rolls', '12 rolls', '36 rolls'] },
    { t: 'flip a fair coin until you get heads', p: 1 / 2, ans: '2 flips', w: ['1 flip', '1.5 flips', '4 flips', '3 flips'] },
    { t: 'draw a card, put it back and shuffle, until you get an ace', p: 1 / 13, ans: '13 draws', w: ['4 draws', '26 draws', '52 draws', '7 draws'] },
    { t: 'roll two dice until you get double sixes', p: 1 / 36, ans: '36 rolls', w: ['6 rolls', '12 rolls', '18 rolls', '72 rolls'] },
  ]);
  return build(`On average, how many tries does it take to ${v.t}?`, v.ans, v.w, 'expected_wait',
    `When each try succeeds with probability p, the average number of tries until the first success is 1/p. Here p = ${frac(1, Math.round(1 / v.p))}, so the average is ${v.ans}.`, rng);
}
function sharedDay(rng: Rng) {
  const n = randInt(rng, 3, 5);
  let noShare = 1;
  for (let i = 0; i < n; i++) noShare *= (7 - i) / 7;
  return build(`${n} people are each born on a random day of the week. What is the probability that at least two of them share the same weekday?`, fmtP(1 - noShare),
    [fmtP(choose(n, 2) / 7 > 1 ? 0.99 : choose(n, 2) / 7), fmtP(noShare), fmtP(n / 7), fmtP(1 / 7)], 'shared_weekday',
    `Find the chance that all ${n} weekdays differ: ${Array.from({ length: n }, (_, i) => `${7 - i}/7`).join(' × ')} = ${fmtP(noShare)}. At least one match is everything else: 1 − ${fmtP(noShare)} = ${fmtP(1 - noShare)}.`, rng);
}

const FAMILIES: Record<MindDifficulty, ((rng: Rng) => ProbabilityQuestion | null)[]> = {
  easy: [urnSingle, dieEvent, cardEvent],
  medium: [complementRule, withoutReplacement, diceSum, independentPair, bothDice],
  hard: [evComparison, binomialExact, conditionalTable, withoutReplacement],
  expert: [bayes, gamblersFallacy, expectedWait, sharedDay, bayes],
};

export function generateProbability(difficulty: MindDifficulty, rng: Rng = Math.random): ProbabilityQuestion {
  for (let i = 0; i < 200; i++) {
    const q = pick(rng, FAMILIES[difficulty])(rng);
    if (q && q.options.length === 4 && new Set(q.options).size === 4 && q.correctIndex >= 0) return q;
  }
  throw new Error('probability generator failed');
}
