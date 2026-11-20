import { payment } from './_ref.mjs';
const c = (name, price, down, rate, term) => ({ name, inputs: { 'Home Purchase Price': price, 'Down Payment': down, 'Interest Rate': rate, 'Term': `${term} Years` }, expect: [{ near: 'Monthly Mortgage Payment', value: payment(price - down, rate, term), tol: 0.01 }] });
export default { id: 'mortgage-loan-calculator', tier: 'A1', sources: ['Standard level-payment amortization formula (annuity); CFPB mortgage payment definition. Known answer: $200,000, 6%, 30 years = $1,199.10'],
  cases: [
    { name: 'classic known answer $200,000 @ 6% / 30y = $1,199.10', inputs: { 'Home Purchase Price': 250000, 'Down Payment': 50000, 'Interest Rate': 6, 'Term': '30 Years' }, expect: [{ near: 'Monthly Mortgage Payment', value: 1199.10, tol: 0.01 }] },
    c('default-like 350k/70k/6.5/30', 350000, 70000, 6.5, 30), c('15 years 5.25%', 500000, 100000, 5.25, 15), c('10 years 7.9%', 180000, 20000, 7.9, 10),
    c('zero down payment', 400000, 0, 6.875, 30), c('0% interest (promo)', 300000, 60000, 0, 15), c('down payment equals price (no loan)', 300000, 300000, 6, 30),
  ] };
