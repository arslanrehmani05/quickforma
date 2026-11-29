# employee-cost-to-employer-calculator: Social Security wage base

**Defect:** the employer Social Security cost was capped at the **2024** wage base (`Math.min(salary, 168600)`), understating it for salaries above 168,600 (about $396.80 at a 175,000 salary).
**Correction:** `src/utils/calculators/employerCost.ts` takes the wage base from the shared tax-year tables: **$184,500 for 2026**. 2024 remains selectable for regression.
**Sources (primary):** IRS Publication 15 (2026): "The social security wage base limit is $184,500"; employer and employee rate 6.2%; Medicare 1.45% with no wage base. FUTA 0.6% on the first $7,000 is the net rate after the full state credit (IRS Form 940 instructions).

| Salary | Employer SS before | After | Difference |
| --- | --- | --- | --- |
| 80,000 | 4,960.00 | 4,960.00 | 0 |
| 175,000 | 10,453.20 | 10,850.00 | +396.80 |
| 200,000 | 10,453.20 | 11,439.00 | +985.80 |
Tests: `tests/calculators/employerCost.test.ts` (6): default example reconciles to 98,142, wage-base boundary, uncapped Medicare, FUTA base, SUTA base, invalid input.

## UNRESOLVED (not changed, flagged)
- **SUTA wage base:** the tool applies SUTA to the first $10,000 of wages. State wage bases differ widely (roughly $7,000 to over $70,000) and state rates vary by employer. The code exposes `sutaWageBase` but the page has no input for it, so SUTA is likely understated for many states. Needs a state table with a source per state, or a new input.
- FUTA assumes the full 5.4% state credit; credit-reduction states pay more.
- Not modelled: state-specific payroll taxes (e.g. paid family leave), benefits taxes, overhead other than listed items.
