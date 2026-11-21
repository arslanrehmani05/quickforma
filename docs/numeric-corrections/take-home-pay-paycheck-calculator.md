# take-home-pay-paycheck-calculator: wrong federal tax brackets

**Defect (measured in Stage 90-100):** the component hard-coded cumulative bracket amounts that are wrong and omitted every bracket above 24%.
| Constant in the old code | Correct 2024 Single value | Error |
| --- | --- | --- |
| `1740 + 3654` (22% bracket base) = 5,394 | 1,160 + 12% x (47,150 - 11,600) = 5,426 | -$32 for every taxpayer in the 22% bracket (including the default example) |
| `+ 9284` (24% bracket base) = 14,678 | 17,168.50 | -$2,490.50 for every taxpayer above 100,525 taxable |
| no 32%, 35%, 37% brackets | | tax stayed at 24% on all income above 100,525 |
It also used 2024 parameters and ignored the 0.9% Additional Medicare Tax.

**Correction:** the math moved to a pure function (`src/utils/calculators/takeHomePay.ts`) that reuses the shared bracket tables in `payrollTax.ts` (tax year 2026 by default, 2024 selectable), with the Social Security wage base cap and the Additional Medicare Tax.

## Sources (primary documents)
IRS Rev. Proc. 2025-32 Table 3 (Single) and section 4.14 (standard deduction $16,100); IRS Rev. Proc. 2023-34 for the 2024 regression values; IRS Publication 15 (2026) for 6.2% to $184,500 and 1.45%; IRC 3101(b)(2) for the 0.9% over $200,000.

## Before / after (Single, 4.5% state, biweekly)
| Gross / pre-tax | Federal tax before (2024 constants, wrong) | Correct 2024 | After (2026 rules) |
| --- | --- | --- | --- |
| 85,000 / 4,000 | 9,629 | 9,661 | 8,990 |
| 120,000 / 0 | 15,848 | 18,338.50 | see tests (2026 Table 3) |
| 250,000 / 0 | 47,048 | 53,014.50 | 51,304 taxable-based (41,024 + 32% x 32,125) |
For a $120,000 salary the old tool understated federal tax by $2,490.50 a year; at $250,000 by $5,966.50.

## Tests
`tests/calculators/takeHomePay.test.ts` (10): every IRS bracket boundary with +/- $1, a case in the 32% bracket, the default example, the 2024 regression values above, Social Security cap, Additional Medicare, pre-tax treatment, and a full reconciliation of net pay.
Browser check (migration branch): `tests/numeric/take-home-pay-paycheck-calculator.mjs`.

## Not covered / for the reviewer
Single filer only; state tax is one flat rate; standard deduction only (no itemizing, credits, QBI); annual salary only; pre-tax deductions assumed not to reduce FICA wages (exact for 401(k), not for Section 125 items). A CPA should confirm these simplifications are acceptable for the stated purpose ("estimate").
