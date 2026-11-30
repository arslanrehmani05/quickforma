// Schedule SE (Form 1040) 2026 and Form 8959, independent reference computed here (two-rate form: 15.3% below the Social Security base, 2.9% above it).
const BASE = 184500;
const BASE_2027 = 192300; // SSA 2027 contribution and benefit base
const se27 = (net, w2 = 0) => { const e = net * 0.9235; if (e < 400) return 0; return 0.124 * Math.min(e, Math.max(0, BASE_2027 - w2)) + 0.029 * e; };
// SE tax with W-2 Social Security wages already earned: Social Security (12.4%) only on min(SE earnings, base - wages); Medicare 2.9% on all SE earnings.
const se = (net, w2 = 0) => { const e = net * 0.9235; if (e < 400) return 0; return 0.124 * Math.min(e, Math.max(0, BASE - w2)) + 0.029 * e; };
export default { id: 'side-hustle-tax-calculator', tier: 'A1', sources: ['IRS Schedule SE (Form 1040) 2026: 92.35%; 12.4% on the smaller of SE earnings or ($184,500 minus Social Security wages from other employment); 2.9% Medicare; $400 minimum', 'IRS Form 8959 Part II: Additional Medicare Tax 0.9% (shown separately)'],
  cases: [
    { name: 'default 36,000 - 6,500 net 29,500: SE tax 4,168.22', inputs: {}, expect: [{ near: 'SELF-EMPLOYMENT TAX', nth: 1, value: se(29500), tol: 1 }] },
    { name: '250,000 net, no other wages: 29,573.375 (was 35,324 with a flat 15.3%)', note: 'reference reproduced two ways in tests/calculators/selfEmploymentTax.test.ts', inputs: { 'Gross 1099 Revenue': 250000, 'Deductible Business Expenses': 0 }, expect: [{ near: 'SELF-EMPLOYMENT TAX', nth: 1, value: se(250000), tol: 1 }] },
    { name: '100,000 net with 100,000 of W-2 Social Security wages: 13,156.15', inputs: { 'Gross 1099 Revenue': 100000, 'Deductible Business Expenses': 0, 'Social Security Wages From Your Regular Job': 100000 }, expect: [{ near: 'SELF-EMPLOYMENT TAX', nth: 1, value: se(100000, 100000), tol: 1 }] },
    { name: 'W-2 wages at the base: only Medicare on 50,000 net = 1,339.08', inputs: { 'Gross 1099 Revenue': 50000, 'Deductible Business Expenses': 0, 'Social Security Wages From Your Regular Job': 184500 }, expect: [{ near: 'SELF-EMPLOYMENT TAX', nth: 1, value: se(50000, 184500), tol: 1 }] },
    { name: '2027: 250,000 net, no other wages: Social Security on 192,300', inputs: { 'Tax year': '2027', 'Gross 1099 Revenue': 250000, 'Deductible Business Expenses': 0 }, expect: [{ near: 'SELF-EMPLOYMENT TAX', nth: 1, value: se27(250000), tol: 1 }] },
  ] };
