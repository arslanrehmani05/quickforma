import { payment } from './_ref.mjs';
// Taxes, insurance and PMI are set to 0 so the monthly payment is principal and interest only, checked against the annuity formula.
const pi = (price, down, rate) => ({ 'Home price': price, 'Down payment': down, 'Interest rate': rate, 'Property tax': 0, 'Homeowners insurance': 0, 'PMI': 0, 'HOA dues': 0 });
const c = (name, price, down, rate, term) => ({ name, inputs: { ...pi(price, down, rate), 'Loan term': `${term} years` }, expect: [{ near: 'Estimated monthly payment', value: payment(price - down, rate, term), tol: 0.01 }] });
export default { id: 'mortgage-loan-calculator', tier: 'A1', sources: ['Standard level-payment amortization formula (annuity); CFPB mortgage payment definition. Known answer: $200,000, 6%, 30 years = $1,199.10'],
  cases: [
    { name: 'classic known answer $200,000 @ 6% / 30y = $1,199.10', inputs: { ...pi(250000, 50000, 6), 'Loan term': '30 years' }, expect: [{ near: 'Estimated monthly payment', value: 1199.10, tol: 0.01 }] },
    c('default-like 350k/70k/6.5/30', 350000, 70000, 6.5, 30), c('15 years 5.25%', 500000, 100000, 5.25, 15), c('10 years 7.9%', 180000, 20000, 7.9, 10),
    c('zero down payment', 400000, 0, 6.875, 30), c('0% interest (promo)', 300000, 60000, 0, 15), c('down payment equals price (no loan)', 300000, 300000, 6, 30),
    { name: 'with tax, insurance and PMI: $400,000, 10% down, 6.5%, 30y, 1.1% tax, $1,800 insurance, 0.5% PMI = $2,942.11',
      inputs: { 'Home price': 400000, 'Down payment': 40000, 'Interest rate': 6.5, 'Loan term': '30 years', 'Property tax': 1.1, 'Homeowners insurance': 1800, 'PMI': 0.5, 'HOA dues': 0 },
      expect: [{ near: 'Estimated monthly payment', value: 2942.11, tol: 0.01 }] },
  ] };
