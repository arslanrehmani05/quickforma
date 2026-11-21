/**
 * Builds astro/registry/numeric-verification.json from the browser results (numeric-verification-results.generated.json) plus the reviewed findings below.
 * Status vocabulary: verified-pending-signoff (all reference cases pass, source reviewed, limitations listed; NOT an expert sign-off),
 * partial (only the default state could be checked), defect (a case fails because of a component or content error), stale (correct for an old tax year),
 * input-broken (typed input is overwritten, tool unusable; default-state arithmetic checked only).
 * Usage: node scripts/astro_numeric_register.mjs
 */
import fs from 'node:fs';
const results = JSON.parse(fs.readFileSync('astro/registry/numeric-verification-results.generated.json', 'utf8'));
const F = {
  'mortgage-loan-calculator': ['verified-pending-signoff', 'Principal and interest only (no taxes or insurance, stated). Term limited to 30/15/10 years. Known answer $1,199.10 matches.'],
  'compound-interest-calculator': ['verified-pending-signoff', 'Annual compounding only (stated). Known answer $19,671.51 matches.'],
  'sales-tax-calculator': ['verified-pending-signoff', 'Single flat rate; no per-jurisdiction rates.'],
  'salary-hourly-converter': ['verified-pending-signoff', 'Fixed 2,080 hours; the page shows hourly/annual ONLY. CONTENT DEFECT: the catalog meta description promises weekly and monthly rates that the tool does not show.'],
  'pto-calculator': ['verified-pending-signoff', 'Assumes an 8-hour workday and no accrual cap.'],
  'total-compensation-calculator': ['verified-pending-signoff', 'Plain sum of the entered components.'],
  'debt-to-income-dti-ratio-calculator': ['verified-pending-signoff', 'Math correct. Wording risk: labels such as "Excellent (Conventional Approved)" and "Fannie Mae guidelines" / "Benchmark < 28%" overstate what a DTI figure decides; thresholds 36/43/50% are rules of thumb.'],
  'bad-debt-allowance-calculator': ['verified-pending-signoff', 'ARITHMETIC ONLY. The 1/3/10/25/50% loss rates are fixed illustrative values; US GAAP (ASC 326) requires the entity\'s own expected credit losses.'],
  'debt-snowball-avalanche-calculator': ['verified-pending-signoff', 'Arithmetic matches an independent amortization simulation. CONTENT DEFECT: the title promises snowball/avalanche but the tool models one combined debt at an average APR; no ordering of debts is modeled.'],
  'gpa-calculator': ['partial', 'Default semester checked (3.55); row-by-row typing not scripted. 4.0 scale letter values are the common registrar convention.'],
  'final-grade-calculator': ['partial', 'Default weighted grade 86.70 matches; required-score and what-if tabs reviewed in the source only.'],
  'loan-payoff-calculator': ['defect', '0% interest shows "Payment Too Low" instead of the payoff time (15,000 at 0% paying 400 is 38 months). Common for promotional loans.'],
  'gpa-scale-converter': ['defect', 'Proportional (ratio) scaling is not how 4.0/4.33 scales relate: an A- average (3.67) is shown as 3.97 on the 4.33 scale and a B (3.0) as 3.25. Weighted 5.0 -> "unweighted" is also not derivable from an average.'],
  'take-home-pay-paycheck-calculator': ['defect', 'Federal tax wrong: bracket bases are 5,394 and 14,678 instead of 5,426 and 17,168.50 (understates $32 at the default, $2,490 at 120,000 salary, $5,966 at 250,000); no brackets above 24%; tax year 2024, Single only.'],
  'sba-7a-loan-calculator': ['defect', 'Upfront guaranty fee applied to the WHOLE loan (3% = 15,000 on 500,000); SBA charges it on the guaranteed portion. Tiers and fee schedule change each fiscal year; not confirmed against the SBA notice (secondary sources disagree on the first tier).'],
  'payroll-tax-estimator': ['stale', 'Correct for tax year 2024 (4/4 reference cases) and says so. Out of date for 2025/2026: standard deduction 14,600 vs 16,100, brackets, Social Security wage base 168,600 vs 184,500. Understates net pay by about 196/year at 60,000 and 725/year at 250,000.'],
  'employee-cost-to-employer-calculator': ['stale', 'Social Security wage base hard-coded at 168,600 (2024; 2026 is 184,500): understates about 396 at a 175,000 salary. SUTA assumed on a fixed 10,000 wage base (real bases vary widely by state).'],
  'overtime-pay-calculator': ['input-broken', 'Typed input is overwritten (wage becomes 1, hours 0). Default-state arithmetic correct (1,392). FLSA weekly 40-hour rule only; no state daily/double-time rules.'],
  'severance-pay-calculator': ['input-broken', 'Typed input is overwritten. Also forces a 1-week minimum (Math.max(1, years x weeks)), so 0 years of service would show 1 week.'],
  'debt-service-coverage-ratio-real-estate': ['input-broken', 'Typed input is overwritten. Default arithmetic correct. Wording "APPROVED" overstates a ratio check; debt service of 0 shows DSCR 0.'],
  'mortgage-refinance-break-even-calculator': ['input-broken', 'Typed input is overwritten. Default arithmetic correct. Simple payback ignores term reset and interest; a payment that does not fall shows 0 months.'],
  'real-estate-debt-yield-calculator': ['input-broken', 'Typed input is overwritten. Default arithmetic correct.'],
  'annual-bonus-tax-withholding-calculator': ['input-broken', 'Typed input is overwritten. Default arithmetic correct. Not handled: 37% mandatory rate above 1,000,000; Social Security wage-base cap; Additional Medicare.'],
  'hsa-triple-tax-advantage-calculator': ['input-broken', 'Typed input is overwritten. Default arithmetic correct. Default contribution 4,150 is the 2024 limit (2026 self-only 4,400); FICA saving applies only to payroll-deducted contributions.'],
  'side-hustle-tax-calculator': ['input-broken', 'Typed input is overwritten. Default correct. SE tax applies 15.3% to all earnings (no Social Security wage-base cap, no 400 minimum); income tax uses one marginal rate on all profit.'],
};
// Corrections prepared on LOCAL branches (not pushed, not merged, not deployed) from production 86c831d. status above is the measured state of the migration/production code.
const FIX = {
  'payroll-tax-estimator': ['fix/numeric-corrections', '8ade9be'], 'take-home-pay-paycheck-calculator': ['fix/numeric-corrections', '96a61be'], 'loan-payoff-calculator': ['fix/numeric-corrections', '414f7ca'],
  'gpa-scale-converter': ['fix/numeric-corrections', '26f2531'], 'employee-cost-to-employer-calculator': ['fix/numeric-corrections', '6b497db'], 'sba-7a-loan-calculator': ['fix/numeric-corrections', '9952912'],
  'overtime-pay-calculator': ['hotfix/input-onvaluechange', '02a729b'], 'severance-pay-calculator': ['hotfix/input-onvaluechange', '02a729b'], 'debt-service-coverage-ratio-real-estate': ['hotfix/input-onvaluechange', '02a729b'],
  'mortgage-refinance-break-even-calculator': ['hotfix/input-onvaluechange', '02a729b'], 'real-estate-debt-yield-calculator': ['hotfix/input-onvaluechange', '02a729b'], 'annual-bonus-tax-withholding-calculator': ['hotfix/input-onvaluechange', '02a729b'],
  'hsa-triple-tax-advantage-calculator': ['hotfix/input-onvaluechange', '02a729b'], 'side-hustle-tax-calculator': ['fix/numeric-corrections', 'e90f87a'],
};
const rows = results.map((r) => ({ id: r.id, tier: r.tier, status: F[r.id]?.[0] ?? 'unreviewed', casesPassed: r.passed, casesTotal: r.cases.length, failedCases: r.cases.filter((c) => !c.ok).map((c) => c.name), findings: F[r.id]?.[1] ?? '', sources: r.sources, checkedOn: new Date().toISOString().slice(0, 10), signedOffBy: null, reviewStatus: 'pending_external_review', fixPrepared: FIX[r.id] ? { branch: FIX[r.id][0], commit: FIX[r.id][1], note: 'local branch only; not merged or deployed; browser verification on the integrated build pending; reviewer sign-off pending' } : null }));
const count = (s) => rows.filter((r) => r.status === s).length;
const out = { note: 'Generated by scripts/astro_numeric_register.mjs. "verified-pending-signoff" is NOT an expert sign-off: signedOffBy stays null until a qualified reviewer approves.', summary: { pendingExternalReview: rows.filter((r) => r.reviewStatus === 'pending_external_review').length, fixPreparedOnLocalBranch: rows.filter((r) => r.fixPrepared).length, tools: rows.length, 'verified-pending-signoff': count('verified-pending-signoff'), partial: count('partial'), defect: count('defect'), stale: count('stale'), 'input-broken': count('input-broken'), cases: `${rows.reduce((s, r) => s + r.casesPassed, 0)}/${rows.reduce((s, r) => s + r.casesTotal, 0)} pass` }, rows };
fs.writeFileSync('astro/registry/numeric-verification.json', JSON.stringify(out, null, 1) + '\n');
console.log(out.summary);
