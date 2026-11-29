# payroll-tax-estimator: tax year 2024 -> 2026

**Defect:** the estimator applied tax year 2024 rules (standard deduction $14,600, brackets, Social Security wage base $168,600) and said so on the page. In November 2026 those are two tax years out of date.
**Correction:** `src/utils/calculators/payrollTax.ts` is now year-parameterised. 2026 is the default (`CURRENT_TAX_YEAR`); 2024 tables are kept and selectable (`taxYear: 2024`) so historical results and tests are unchanged.

## Authoritative sources (primary documents, read in full)
| Parameter | Value | Source |
| --- | --- | --- |
| Standard deduction 2026 | Single $16,100; Married filing jointly $32,200; Head of household $24,150 | IRS Rev. Proc. 2025-32, section 4.14 (https://www.irs.gov/pub/irs-drop/rp-25-32.pdf) |
| Rate tables 2026 | Single (Table 3): 12,400 / 50,400 / 105,700 / 201,775 / 256,225 / 640,600; Joint (Table 1): 24,800 / 100,800 / 211,400 / 403,550 / 512,450 / 768,700; Head of household (Table 2): 17,700 / 67,450 / 105,700 / 201,750 / 256,200 / 640,600 | IRS Rev. Proc. 2025-32, section 3.01 |
| Social Security | 6.2% to a wage base of $184,500; Medicare 1.45%, no wage base | IRS Publication 15 (2026) (https://www.irs.gov/publications/p15) |
| Additional Medicare Tax | 0.9% on wages over $200,000 (single/head of household) / $250,000 (joint); statutory, not indexed | IRC 3101(b)(2); IRS Form 8959 |

## Before / after (Single, $5,000 per month = $60,000 a year)
| | Before (2024) | After (2026) |
| --- | --- | --- |
| Standard deduction | $14,600 | $16,100 |
| Taxable income | $45,400 | $43,900 |
| Federal tax per year | $5,216.00 | $5,020.00 |
| Net monthly paycheck | $4,182.83 | $4,199.17 |
| $250,000 salary: Social Security per year | $10,453.20 | $11,439.00 |
Overstatement of withholding that the old version produced under 2026 rules: $196 a year at $60,000 and about $725 a year in net pay at $250,000 (numeric verification, Stage 90-100).

## Tests
`tests/calculators/payrollTax.test.ts`: the existing 2024 tests now pass `taxYear: 2024` explicitly (unchanged expectations); new 2026 tests take their expected values from the IRS tables (cumulative "tax is" amounts at every bracket boundary for all three filing statuses, one dollar above and below), the wage-base cap at $184,500, Additional Medicare over $200,000, and a known $60,000 example.
Browser verification: `tests/numeric/payroll-tax-estimator.mjs` (2026 cases) from the migration branch.

## Not covered / for the reviewer
Federal income tax is an annualised-bracket estimate, not the IRS Publication 15-T percentage-method withholding tables (no Form W-4 inputs, no pre-tax deductions, no state tax). Head-of-household and joint 2026 tables are taken from the IRS document; a CPA should confirm the intended methodology.
**Content-record note:** the generated content record for this tool (in the migration branch) and the SEO worked example in `sampleToolSeoData.ts` (updated here) must match; the record is owned by the content workflow and was not edited.
