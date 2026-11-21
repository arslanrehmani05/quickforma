import { payment } from './_ref.mjs';
// Payment on (loan + fee + packaging) at prime + spread, as the tool states it finances the fee. FEE RULE under test: SBA charges the upfront guaranty fee on the GUARANTEED portion (typically 75-85%), not the whole loan.
const pay = (L, fee, pk, rate, yrs) => payment(L + fee + pk, rate, yrs);
export default { id: 'sba-7a-loan-calculator', tier: 'A1', sources: ['SBA Information Notice 5000-881797 (FY2027, effective Oct 1, 2026): fee = tier percentage x GUARANTEED portion; sba.gov: guaranty up to 85% (<= $150,000) / 75% (above)'],
  cases: [
    { name: 'payment on loan + corrected fee 11,250 + packaging 5,000 (500k, 11.25%, 10y)', inputs: { 'SBA Loan Request Amount': 500000, 'Prime Rate': 8.5, 'Lender Spread': 2.75, 'Loan Term': 10, 'Packaging': 5000 }, expect: [{ near: 'MONTHLY PAYMENT (P&I)', value: pay(500000, 11250, 5000, 11.25, 10), tol: 0.02 }] },
    { name: 'FEE RULE: 500,000 loan, 75% guaranteed, 3% fee on the guaranteed portion = 11,250', note: 'was a defect: the component applied 3% to the whole loan = 15,000', inputs: { 'SBA Loan Request Amount': 500000 }, expect: [{ near: 'SBA Guaranty Fee', value: 0.75 * 500000 * 0.03, tol: 1 }] },
    { name: 'small loan 100,000: 85% guaranteed x 2% = 1,700', note: 'was 0 before the correction; SBA Information Notice 5000-881797', inputs: { 'SBA Loan Request Amount': 100000 }, expect: [{ near: 'SBA Guaranty Fee', value: 1700, tol: 1 }] },
  ] };
