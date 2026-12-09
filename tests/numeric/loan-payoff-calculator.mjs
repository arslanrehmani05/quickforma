import { monthsToPayoff } from './_ref.mjs';
// "I pay a set amount" mode: months until the balance reaches zero (the last payment may be partial, so the count rounds up).
const c = (name, B, r, pay) => { const n = monthsToPayoff(B, r, pay); return { name, inputs: { 'Current balance': B, 'Interest rate (APR)': r, 'Monthly payment': pay }, ...(n === null ? { contains: ['would never go down'], expect: [] } : { expect: [{ near: 'Paid off in', value: Math.ceil(n - 1e-9), tol: 0 }] }) }; };
export default { id: 'loan-payoff-calculator', tier: 'A1', sources: ['Month-by-month amortization simulation (independent of the schedule built by the component)'],
  cases: [c('default 15,000 @ 12% paying 400', 15000, 12, 400), c('credit card 8,000 @ 22.9% paying 300', 8000, 22.9, 300), c('small loan 2,500 @ 6% paying 150', 2500, 6, 150),
    c('payment equals monthly interest (never repaid)', 10000, 12, 100), c('payment below interest (never repaid)', 10000, 12, 50),
    c('0% promotional loan: 15,000 @ 0% paying 400 = 38 months', 15000, 0, 400),
    c('0% interest, 1,200 paying 100 = 12 months', 1200, 0, 100)] };
