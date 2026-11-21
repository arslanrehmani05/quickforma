# side-hustle-tax-calculator: Social Security wage base, other wages, Additional Medicare

**Defect:** the tool applied 15.3% to all self-employment earnings, so there was no Social Security limit. It also assumed no other employment even though the tool's own "Regular Federal Tax Bracket" input shows the user has a regular (W-2) job, and it never applied the $400 minimum or the Additional Medicare Tax.
**Correction:** `src/utils/calculators/selfEmploymentTax.ts`, following the lines of Schedule SE exactly, plus one new input: **Social Security wages from your regular job (W-2 box 3)**, default 0.

## Authoritative sources (primary documents, read in full)
- **IRS Schedule SE (Form 1040) 2026** (https://www.irs.gov/pub/irs-pdf/f1040sse.pdf): line 4a net profit x 92.35%; line 7 maximum combined wages and SE earnings subject to Social Security tax **$184,500 for 2026**; lines 8a-8d total Social Security wages and tips from other employment; line 9 = line 7 minus line 8d (not below zero); line 10 = 12.4% x the **smaller of line 6 or line 9**; line 11 = 2.9% x line 6 (no limit); line 12 SE tax; line 13 deduction = 50% of line 12. The instructions page confirms: "You must pay SE tax if you had net earnings of $400 or more".
- **IRS Form 8959 Part II**: Additional Medicare Tax on SE income: line 9 threshold (single/head of household $200,000; joint $250,000; separate $125,000), line 10 Medicare wages, line 11 = threshold minus wages (not below 0), line 12 = SE earnings minus line 11 (not below 0), line 13 = 0.9% x line 12.

## The $250,000 reference, independently reproduced
Net profit 250,000, no other wages: SE earnings = 250,000 x 0.9235 = 230,875. Route A (the engine and the form): Social Security 12.4% x min(230,875; 184,500) = 22,878.00; Medicare 2.9% x 230,875 = 6,695.375; **SE tax = 29,573.375**.
Route B (written separately in the test, different algebra): 15.3% x 184,500 = 28,228.50 plus 2.9% x (230,875 - 184,500) = 1,344.875 = **29,573.375**. The two agree to the cent. The old tool showed **$35,324** (15.3% x 230,875), an overstatement of $5,750.50.
Additional Medicare Tax (Form 8959, separate from Schedule SE tax and not deductible): 0.9% x (230,875 - 200,000) = 277.875.

## Before / after
| Case | Before | After |
| --- | --- | --- |
| Net 29,500, no other wages | 4,168.22 | 4,168.22 (unchanged) |
| Net 250,000, no other wages | 35,323.88 | 29,573.375 (+ 277.875 Additional Medicare Tax shown separately) |
| Net 100,000 with 100,000 of W-2 Social Security wages | 14,129.55 | 13,156.15 (Social Security on 84,500 only) |
| Net 50,000 with W-2 wages at or above 184,500 | 7,064.78 (15.3%) | 1,339.08 (Medicare only) |
| Net 400 (SE earnings 369.40) | 56.52 | 0 (under the $400 rule) |
The total tax reserve now includes the Additional Medicare Tax, and the one-half deduction excludes it.

## Tests (`tests/calculators/selfEmploymentTax.test.ts`, 18)
Below the base (default example, $400 rule), crossing it (net 200,000, exactly at the base, one-dollar steps move tax by 15.3 and 2.9 cents), above it (250,000 reference by two routes, 1,000,000), other W-2 Social Security wages (partial, at or above the base, shortcut overstatement 973.40, shifted cap), Medicare (2.9% uncapped; Additional Medicare with no wages, with 150,000 wages, with wages at or above 200,000, separate Medicare wages), constants, invalid input.

## Not covered / for the CPA reviewer
Single threshold only; no joint or separate filers; no net operating losses, farm optional methods, church-employee income, or a spouse's wages; federal and state income tax still use one marginal rate on all adjusted profit (no standard deduction, QBI deduction or bracket progression); estimated quarterly payments are simply one quarter of the total. The Social Security wages field uses the same amount for Medicare wages unless the engine is called with separate values.
