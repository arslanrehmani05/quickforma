import { payment } from './_ref.mjs';
// Payment on (loan + fee + packaging) at prime + spread, as the tool states it finances the fee. FEE RULE under test: SBA charges the upfront guaranty fee on the GUARANTEED portion (typically 75-85%), not the whole loan.
const pay = (L, fee, pk, rate, yrs) => payment(L + fee + pk, rate, yrs);
export default { id: 'sba-7a-loan-calculator', tier: 'A1', sources: ['SBA 7(a) FY2026 upfront guaranty fee schedule (SBA Information Notice 5000-872051 as reported by secondary sources; the sources disagree on the first tier; NOT confirmed against the SBA text): fee = percentage of the GUARANTEED portion'],
  cases: [
    { name: 'payment arithmetic given the tool\'s own fee (500k, 11.25%, 10y, fee 15,000, packaging 5,000)', inputs: { 'SBA Loan Request Amount': 500000, 'Prime Rate': 8.5, 'Lender Spread': 2.75, 'Loan Term': 10, 'Packaging': 5000 }, expect: [{ near: 'MONTHLY PAYMENT (P&I)', value: pay(500000, 15000, 5000, 11.25, 10), tol: 0.02 }] },
    { name: 'FEE RULE: 500,000 loan, 75% guaranteed, 3% fee on the guaranteed portion = 11,250', note: 'KNOWN DEFECT (high suspicion): the component applies 3% to the whole loan = 15,000', inputs: { 'SBA Loan Request Amount': 500000 }, expect: [{ near: 'SBA Guaranty Fee:', value: 0.75 * 500000 * 0.03, tol: 1 }] },
    { name: 'small loan 100,000 (tool shows 0 fee)', note: 'UNVERIFIED: FY2026 sources disagree on whether loans of 150,000 or less carry a fee', inputs: { 'SBA Loan Request Amount': 100000 }, expect: [{ near: 'SBA Guaranty Fee:', value: 0, tol: 1 }] },
  ] };
