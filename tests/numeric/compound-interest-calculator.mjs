import { fvAnnual } from './_ref.mjs';
const c = (name, P, r, y) => ({ name, inputs: { 'Initial Principal Deposit': P, 'Annual Interest Rate': r, 'Investment Horizon': y }, expect: [{ near: 'Yrs)', value: fvAnnual(P, r, y), tol: 0.01 }, { near: 'Total Interest Earned:', value: fvAnnual(P, r, y) - P, tol: 0.01 }] });
export default { id: 'compound-interest-calculator', tier: 'A1', sources: ['A = P(1+r)^t (annual compounding), the tool states "annual compound growth". Known answer: $10,000 at 7% for 10 years = $19,671.51'],
  cases: [{ name: 'known answer $10,000 / 7% / 10y = $19,671.51', inputs: { 'Initial Principal Deposit': 10000, 'Annual Interest Rate': 7, 'Investment Horizon': 10 }, expect: [{ near: 'Yrs)', value: 19671.51, tol: 0.01 }] },
    c('1,000 @ 5% for 30y', 1000, 5, 30), c('250,000 @ 4.25% for 20y', 250000, 4.25, 20), c('0% rate', 5000, 0, 12), c('fractional rate 0.35%', 20000, 0.35, 7), c('max horizon 50y', 1000, 8, 50)] };
