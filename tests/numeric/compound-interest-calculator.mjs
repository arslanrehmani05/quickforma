import { fvAnnual } from './_ref.mjs';
// Single deposit, no contributions, yearly compounding: A = P(1 + r)^t. Plus one monthly-compounding case with contributions,
// checked against the closed-form future value of a lump sum plus an ordinary annuity.
const one = (P, r, y) => ({ 'Starting amount': P, 'Interest rate': r, 'Years to grow': y, 'Regular contribution': 0, 'Compounding': 'Yearly' });
const c = (name, P, r, y) => ({ name, inputs: one(P, r, y), expect: [{ near: 'years', value: fvAnnual(P, r, y), tol: 0.01 }, { near: 'Interest earned', value: Math.round(fvAnnual(P, r, y) - P), tol: 1 }] });
const i = 0.05 / 12, fvMonthly = 10000 * Math.pow(1 + i, 120) + (100 * (Math.pow(1 + i, 120) - 1)) / i;
export default { id: 'compound-interest-calculator', tier: 'A1', sources: ['A = P(1 + r/k)^(kt); future value of an ordinary annuity PMT((1 + i)^n - 1)/i. Known answer: $10,000 at 7% for 10 years, yearly compounding = $19,671.51'],
  cases: [{ name: 'known answer $10,000 / 7% / 10y = $19,671.51', inputs: one(10000, 7, 10), expect: [{ near: 'years', value: 19671.51, tol: 0.01 }] },
    c('1,000 @ 5% for 30y', 1000, 5, 30), c('250,000 @ 4.25% for 20y', 250000, 4.25, 20), c('0% rate', 5000, 0, 12), c('fractional rate 0.35%', 20000, 0.35, 7), c('max horizon 50y', 1000, 8, 50),
    { name: '$10,000 + $100/month at 5% monthly compounding for 10 years', inputs: { 'Starting amount': 10000, 'Interest rate': 5, 'Years to grow': 10, 'Regular contribution': 100, 'Compounding': 'Monthly', 'Every': 'Month', 'Added at the': 'End' }, expect: [{ near: 'years', value: fvMonthly, tol: 0.05 }] }] };
