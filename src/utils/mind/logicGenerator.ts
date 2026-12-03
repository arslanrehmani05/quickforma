/**
 * Logic Challenge question generator.
 * Two engines, both verified by construction:
 *  1. Propositional forms (modus ponens/tollens, disjunctive syllogism, hypothetical chains, and the two classic fallacy traps)
 *     over a bank of everyday three-step condition chains.
 *  2. Ordering and position puzzles checked by brute force over every arrangement: the correct option is true in every
 *     arrangement that fits the clues, and every distractor is false in at least one of them.
 */
import type { LogicQuestion, MindDifficulty } from '../../types/mind';
import { Rng, pick, sample, shuffle, permutations } from './rng';

// ---------------------------------------------------------------- condition chains: P -> Q -> R
interface Clause { pos: string; neg: string }
const C = (pos: string, neg: string): Clause => ({ pos, neg });
const CHAINS: [Clause, Clause, Clause][] = [
  [C('the invoice is approved', 'the invoice is not approved'), C('the payment is scheduled', 'the payment is not scheduled'), C('the supplier is paid on time', 'the supplier is not paid on time')],
  [C('the alarm is triggered', 'the alarm is not triggered'), C('the doors lock', 'the doors do not lock'), C('the guard is notified', 'the guard is not notified')],
  [C('it rains', 'it does not rain'), C('the match is postponed', 'the match is not postponed'), C('the tickets are refunded', 'the tickets are not refunded')],
  [C('the server is overloaded', 'the server is not overloaded'), C('requests are queued', 'requests are not queued'), C('page loads slow down', 'page loads do not slow down')],
  [C('the order is paid', 'the order is not paid'), C('the order is packed', 'the order is not packed'), C('the order ships today', 'the order does not ship today')],
  [C('the temperature drops below freezing', 'the temperature does not drop below freezing'), C('the pipes freeze', 'the pipes do not freeze'), C('the water supply stops', 'the water supply does not stop')],
  [C('Maya finishes the report', 'Maya does not finish the report'), C('the manager reviews it', 'the manager does not review it'), C('the client receives it Friday', 'the client does not receive it Friday')],
  [C('the battery is charged', 'the battery is not charged'), C('the drone takes off', 'the drone does not take off'), C('the survey photos are taken', 'the survey photos are not taken')],
  [C('the password is correct', 'the password is not correct'), C('the account unlocks', 'the account does not unlock'), C('the dashboard loads', 'the dashboard does not load')],
  [C('the store runs a sale', 'the store does not run a sale'), C('foot traffic rises', 'foot traffic does not rise'), C('extra staff are scheduled', 'extra staff are not scheduled')],
  [C('the flight is delayed', 'the flight is not delayed'), C('Sam misses the connection', 'Sam does not miss the connection'), C('Sam stays overnight', 'Sam does not stay overnight')],
  [C('the test suite passes', 'the test suite does not pass'), C('the build is deployed', 'the build is not deployed'), C('users get the update', 'users do not get the update')],
  [C('the oven reaches 400 degrees', 'the oven does not reach 400 degrees'), C('the bread is baked', 'the bread is not baked'), C('the bakery opens on time', 'the bakery does not open on time')],
  [C('the contract is signed', 'the contract is not signed'), C('the project starts Monday', 'the project does not start Monday'), C('the team is staffed this week', 'the team is not staffed this week')],
  [C('the river floods', 'the river does not flood'), C('the bridge closes', 'the bridge does not close'), C('traffic is rerouted', 'traffic is not rerouted')],
  [C('Leo studies tonight', 'Leo does not study tonight'), C('Leo passes the quiz', 'Leo does not pass the quiz'), C('Leo keeps his scholarship', 'Leo does not keep his scholarship')],
  [C('the shipment clears customs', 'the shipment does not clear customs'), C('the warehouse receives it', 'the warehouse does not receive it'), C('the shelves are restocked', 'the shelves are not restocked')],
  [C('the light turns green', 'the light does not turn green'), C('the bus moves', 'the bus does not move'), C('the passengers arrive on time', 'the passengers do not arrive on time')],
  [C('the sensor detects smoke', 'the sensor does not detect smoke'), C('the sprinklers activate', 'the sprinklers do not activate'), C('the fire is contained', 'the fire is not contained')],
  [C('the budget is approved', 'the budget is not approved'), C('two engineers are hired', 'two engineers are not hired'), C('the launch moves forward', 'the launch does not move forward')],
  [C('the library is open', 'the library is not open'), C('Priya returns the book', 'Priya does not return the book'), C('Priya avoids a late fee', 'Priya does not avoid a late fee')],
  [C('the price drops below $50', 'the price does not drop below $50'), C('Omar buys the jacket', 'Omar does not buy the jacket'), C('Omar wears it to the interview', 'Omar does not wear it to the interview')],
];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const NOTHING = 'Nothing definite can be concluded';

function mcq(premiseText: string, questionText: string, correct: string, distractors: string[], family: string, explanation: string, rng: Rng): LogicQuestion {
  const options = shuffle(rng, [correct, ...distractors.filter((d) => d !== correct)].slice(0, 4));
  return { premiseText, questionText, options, correctIndex: options.indexOf(correct), family, explanation };
}

function propositional(kind: string, rng: Rng): LogicQuestion {
  const [P, Q, R] = pick(rng, CHAINS);
  switch (kind) {
    case 'modus_ponens':
      return mcq(`If ${P.pos}, then ${Q.pos}. ${cap(P.pos)}.`, 'What must be true?', cap(Q.pos), [cap(Q.neg), cap(P.neg), NOTHING], kind,
        `The rule says that whenever ${P.pos}, ${Q.pos}. We are told ${P.pos}, so ${Q.pos} (modus ponens).`, rng);
    case 'disjunctive':
      return mcq(`Either ${P.pos} or ${Q.pos} (or both). ${cap(P.neg)}.`, 'What must be true?', cap(Q.pos), [cap(Q.neg), cap(P.pos), NOTHING], kind,
        `At least one of the two must be true. We are told ${P.neg}, so the other one must hold: ${Q.pos}.`, rng);
    case 'modus_tollens':
      return mcq(`If ${P.pos}, then ${Q.pos}. ${cap(Q.neg)}.`, 'What must be true?', cap(P.neg), [cap(P.pos), cap(Q.pos), NOTHING], kind,
        `If ${P.pos}, ${Q.pos} would follow. But ${Q.neg}, so ${P.neg} (modus tollens).`, rng);
    case 'affirming_consequent':
      return mcq(`If ${P.pos}, then ${Q.pos}. ${cap(Q.pos)}.`, `What can you conclude about whether ${P.pos}?`, NOTHING, [cap(P.pos), cap(P.neg), cap(Q.neg)], kind,
        `The rule only says what happens when ${P.pos}. Something else could explain why ${Q.pos}, so it does not prove that ${P.pos}. Concluding it would be the fallacy of affirming the consequent.`, rng);
    case 'denying_antecedent':
      return mcq(`If ${P.pos}, then ${Q.pos}. ${cap(P.neg)}.`, `What can you conclude about whether ${Q.pos}?`, NOTHING, [cap(Q.neg), cap(Q.pos), cap(P.pos)], kind,
        `The rule only says what happens when ${P.pos}. Since ${P.neg}, the rule tells us nothing, and it is still possible that ${Q.pos}. Concluding that ${Q.neg} would be the fallacy of denying the antecedent.`, rng);
    case 'chain_forward':
      return mcq(`If ${P.pos}, then ${Q.pos}. If ${Q.pos}, then ${R.pos}. ${cap(P.pos)}.`, 'What must be true?', cap(R.pos), [cap(R.neg), cap(Q.neg), NOTHING], kind,
        `${cap(P.pos)}, so ${Q.pos} (first rule), and therefore ${R.pos} (second rule).`, rng);
    case 'chain_backward':
    default:
      return mcq(`If ${P.pos}, then ${Q.pos}. If ${Q.pos}, then ${R.pos}. ${cap(R.neg)}.`, 'What must be true?', cap(P.neg), [cap(P.pos), cap(Q.pos), NOTHING], 'chain_backward',
        `Since ${R.neg}, ${Q.neg} (otherwise the second rule would make ${R.pos}). And since ${Q.neg}, ${P.neg} (otherwise the first rule would make ${Q.pos}).`, rng);
  }
}

// ---------------------------------------------------------------- category syllogisms
const CATEGORY_CHAINS: [string, string, string][] = [
  ['squares', 'rectangles', 'four-sided shapes'], ['invoices', 'financial documents', 'business records'], ['oak trees', 'trees', 'plants'],
  ['sedans', 'cars', 'vehicles'], ['violins', 'string instruments', 'musical instruments'], ['salmon', 'fish', 'animals'],
  ['laptops', 'computers', 'electronic devices'], ['poems', 'written works', 'creative works'], ['pilots', 'licensed operators', 'trained staff'],
  ['emeralds', 'gemstones', 'minerals'], ['sparrows', 'birds', 'vertebrates'], ['spreadsheets', 'data files', 'digital files'],
  ['nurses', 'healthcare workers', 'essential workers'], ['bicycles', 'two-wheeled vehicles', 'vehicles'], ['tulips', 'flowers', 'plants'],
];
function syllogism(kind: 'all' | 'some', rng: Rng): LogicQuestion {
  const [a, b, c] = pick(rng, CATEGORY_CHAINS);
  if (kind === 'all') {
    return mcq(`All ${a} are ${b}. All ${b} are ${c}.`, 'Which statement must be true?', `All ${a} are ${c}`, [`All ${c} are ${a}`, `No ${a} are ${c}`, `Some ${b} are not ${c}`], 'syllogism_all',
      `Everything in the first group is in the second, and everything in the second is in the third, so every ${a.replace(/s$/, '')} is in the third group. The reverse ("All ${c} are ${a}") does not follow.`, rng);
  }
  const x = pick(rng, ['items in the sale', 'products in the catalog', 'entries on the list', 'samples in the study']);
  return mcq(`Some ${x} are ${a}. All ${a} are ${b}.`, 'Which statement must be true?', `Some ${x} are ${b}`, [`All ${x} are ${b}`, `All ${b} are ${a}`, `No ${x} are ${b}`], 'syllogism_some',
    `The ${x} that are ${a} are also ${b}, so at least some ${x} are ${b}. Nothing says all of them are.`, rng);
}

// ---------------------------------------------------------------- orderings (model-checked)
const NAMES = ['Ava', 'Ben', 'Chloe', 'Diego', 'Ella', 'Felix', 'Grace', 'Hugo', 'Iris', 'Jonah', 'Kira', 'Liam', 'Maya', 'Noah', 'Olivia', 'Priya', 'Quinn', 'Ruby', 'Sam', 'Tara', 'Uma', 'Victor', 'Wes', 'Zoe'];
const METRICS = [
  { more: 'taller than', most: 'the tallest', least: 'the shortest' },
  { more: 'older than', most: 'the oldest', least: 'the youngest' },
  { more: 'faster than', most: 'the fastest', least: 'the slowest' },
  { more: 'richer than', most: 'the richest', least: 'the least wealthy' },
  { more: 'heavier than', most: 'the heaviest', least: 'the lightest' },
  { more: 'ahead of', most: 'in first place', least: 'in last place' },
];

interface Stmt { text: string; holds: (rank: number[]) => boolean } // rank[i] = position of person i (0 = most)

function orderingQuestion(n: number, minClues: number, rng: Rng, family: string): LogicQuestion | null {
  const people = sample(rng, NAMES, n);
  const m = pick(rng, METRICS);
  const hidden = shuffle(rng, [...Array(n).keys()]); // hidden[pos] = person
  const rankOf = (perm: number[]) => { const r = Array(n); perm.forEach((p, pos) => { r[p] = pos; }); return r as number[]; };
  const H = rankOf(hidden);
  // candidate clues: true pairwise comparisons in the hidden order
  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && H[i] < H[j]) pairs.push([i, j]);
  const clues = sample(rng, pairs, Math.min(pairs.length, minClues + (rng() < 0.5 ? 1 : 0)));
  const models = permutations(n).map(rankOf).filter((r) => clues.every(([a, b]) => r[a] < r[b]));
  const stmts: Stmt[] = [];
  for (let i = 0; i < n; i++) {
    stmts.push({ text: `${people[i]} is ${m.most}`, holds: (r) => r[i] === 0 });
    stmts.push({ text: `${people[i]} is ${m.least}`, holds: (r) => r[i] === n - 1 });
    for (let j = 0; j < n; j++) if (i !== j) stmts.push({ text: `${people[i]} is ${m.more} ${people[j]}`, holds: (r) => r[i] < r[j] });
  }
  const clueTexts = new Set(clues.map(([a, b]) => `${people[a]} is ${m.more} ${people[b]}`));
  const guaranteed = stmts.filter((s) => !clueTexts.has(s.text) && models.every(s.holds));
  const notGuaranteed = stmts.filter((s) => !models.every(s.holds));
  const possible = notGuaranteed.filter((s) => models.some(s.holds));
  const impossible = notGuaranteed.filter((s) => !models.some(s.holds));
  if (!guaranteed.length || possible.length + impossible.length < 3) return null;
  // prefer a correct answer that needs chaining (not a superlative that is one clue away) and distractors that are possible but unproven
  const correct = pick(rng, guaranteed);
  const distractors = [...sample(rng, possible, Math.min(2, possible.length)), ...sample(rng, impossible, 3)].slice(0, 3);
  if (distractors.length < 3) return null;
  const premise = shuffle(rng, clues).map(([a, b]) => `${people[a]} is ${m.more} ${people[b]}.`).join(' ');
  const orders = models.map((r) => [...Array(n).keys()].sort((x, y) => r[x] - r[y]).map((p) => people[p]).join(' > '));
  const explanation = models.length === 1
    ? `Only one order fits every clue, from ${m.most.replace(/^the |^in /, '')} to ${m.least.replace(/^the |^in /, '')}: ${orders[0]}. So "${correct.text}" must be true; the other options are false in that order.`
    : `The clues allow ${models.length} orders${models.length <= 3 ? ` (${orders.join('; ')})` : ''}. "${correct.text}" is true in every one of them, so it must be true. Each other option is false in at least one order that fits.`;
  return mcq(premise, 'Which statement must be true?', correct.text, distractors.map((d) => d.text), family, explanation, rng);
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const EVENTS = [
  { s: 'presents', base: 'present' }, { s: 'interviews', base: 'interview' }, { s: 'gives a demo', base: 'give a demo' },
  { s: 'runs the stand-up', base: 'run the stand-up' }, { s: 'leads the workshop', base: 'lead the workshop' }, { s: 'hosts the call', base: 'host the call' },
];

function scheduleQuestion(n: number, rng: Rng): LogicQuestion | null {
  const people = sample(rng, NAMES, n);
  const days = DAYS.slice(0, n);
  const ev = pick(rng, EVENTS);
  const verb = ev.s;
  const hidden = shuffle(rng, [...Array(n).keys()]);
  const dayOf = (perm: number[]) => { const d = Array(n); perm.forEach((p, i) => { d[p] = i; }); return d as number[]; };
  const H = dayOf(hidden);
  type Clue = { text: string; ok: (d: number[]) => boolean };
  const cands: Clue[] = [];
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      if (a === b) continue;
      if (H[a] < H[b]) cands.push({ text: `${people[a]} ${verb} on an earlier day than ${people[b]}.`, ok: (d) => d[a] < d[b] });
      if (H[a] + 1 === H[b]) cands.push({ text: `${people[a]} ${verb} the day before ${people[b]}.`, ok: (d) => d[a] + 1 === d[b] });
      if (a < b && Math.abs(H[a] - H[b]) > 1) cands.push({ text: `${people[a]} and ${people[b]} do not go on consecutive days.`, ok: (d) => Math.abs(d[a] - d[b]) > 1 });
    }
    for (let k = 0; k < n; k++) if (H[a] !== k) cands.push({ text: `${people[a]} does not go on ${days[k]}.`, ok: (d) => d[a] !== k });
  }
  const all = permutations(n).map(dayOf);
  // add clues until the guaranteed set is informative but the full schedule is not handed over clue by clue
  const clues: Clue[] = [];
  let models = all;
  for (const c of shuffle(rng, cands)) {
    if (models.length <= 2) break;
    const next = models.filter(c.ok);
    if (next.length < models.length) { clues.push(c); models = next; }
    if (clues.length >= n + 1) break;
  }
  const stmts: { text: string; holds: (d: number[]) => boolean }[] = [];
  for (let a = 0; a < n; a++) {
    for (let k = 0; k < n; k++) stmts.push({ text: `${people[a]} ${verb} on ${days[k]}`, holds: (d) => d[a] === k });
    for (let b = 0; b < n; b++) if (a !== b) stmts.push({ text: `${people[a]} ${verb} before ${people[b]}`, holds: (d) => d[a] < d[b] });
  }
  const clueSet = new Set(clues.map((c) => c.text.replace(/\.$/, '')));
  const guaranteed = stmts.filter((s) => models.every(s.holds) && !clueSet.has(s.text));
  const possible = stmts.filter((s) => !models.every(s.holds) && models.some(s.holds));
  const impossible = stmts.filter((s) => !models.some(s.holds));
  if (!guaranteed.length || possible.length < 2 || impossible.length < 1) return null;
  const correct = pick(rng, guaranteed);
  const distractors = [...sample(rng, possible, 2), ...sample(rng, impossible, 1)];
  const premise = `${people.join(', ').replace(/, ([^,]*)$/, ' and $1')} each ${ev.base} once, on different days from ${days[0]} to ${days[n - 1]}. ${clues.map((c) => c.text).join(' ')}`;
  const explanation = models.length === 1
    ? `Only one schedule fits every clue: ${models[0].map((_, i) => i).sort((x, y) => models[0][x] - models[0][y]).map((p) => `${days[models[0][p]]} ${people[p]}`).join(', ')}. So "${correct.text}" must be true.`
    : `${models.length} schedules fit the clues${models.length <= 3 ? ` (${models.map((d) => [...Array(n).keys()].sort((x, y) => d[x] - d[y]).map((p) => `${days[d[p]].slice(0, 3)} ${people[p]}`).join(', ')).join('; ')})` : ''}. "${correct.text}" holds in all of them, so it must be true. Each other option fails in at least one schedule that fits.`;
  return mcq(premise, 'Which statement must be true?', correct.text, distractors.map((d) => d.text), 'schedule_positions', explanation, rng);
}

function retry(f: () => LogicQuestion | null): LogicQuestion {
  for (let i = 0; i < 200; i++) { const q = f(); if (q && new Set(q.options).size === 4) return q; }
  throw new Error('logic generator failed');
}

export function generateLogic(difficulty: MindDifficulty, rng: Rng = Math.random): LogicQuestion {
  const families: Record<MindDifficulty, (() => LogicQuestion | null)[]> = {
    easy: [() => propositional('modus_ponens', rng), () => propositional('disjunctive', rng), () => syllogism('all', rng), () => orderingQuestion(3, 2, rng, 'transitive_3')],
    medium: [() => propositional('modus_tollens', rng), () => propositional('affirming_consequent', rng), () => propositional('chain_forward', rng), () => orderingQuestion(4, 3, rng, 'transitive_4')],
    hard: [() => propositional('chain_backward', rng), () => propositional('denying_antecedent', rng), () => syllogism('some', rng), () => orderingQuestion(4, 3, rng, 'transitive_4'), () => orderingQuestion(5, 4, rng, 'transitive_5')],
    expert: [() => scheduleQuestion(4, rng), () => scheduleQuestion(5, rng), () => orderingQuestion(5, 4, rng, 'transitive_5')],
  };
  return retry(pick(rng, families[difficulty]));
}
