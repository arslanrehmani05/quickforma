# loan-payoff-calculator: zero-interest loans

**Defect:** at 0% interest the component showed "Payment Too Low" (it only handled a positive rate), so a 0% promotional loan of 15,000 paid at 400 a month displayed no payoff time instead of 38 months. A zero balance also showed "Payment Too Low".
**Correction:** `src/utils/calculators/loanPayoff.ts` (`monthsToPayoff`): n = B / M at 0%; n = ln(M / (M - B*i)) / ln(1 + i) otherwise; `null` only when the payment cannot cover the first month's interest or is zero; a zero balance returns 0 ("No balance to pay off").
**Source:** the standard level-payment amortization (annuity) formula, as in any lending text; the test reference is an independent month-by-month simulation.

| Input | Before | After |
| --- | --- | --- |
| 15,000 at 0%, paying 400 | Payment Too Low | 38 Months (3.1 years) |
| 1,200 at 0%, paying 100 | Payment Too Low | 12 Months |
| balance 0 | Payment Too Low | 0 Months, "No balance to pay off." |
| 15,000 at 12%, paying 400 | 48 Months | 48 Months (unchanged) |

Tests: `tests/calculators/loanPayoff.test.ts` (11: simulation equality for five cases, 0% cases, never-repaid cases, zero/negative/NaN inputs, continuity near 0%). Browser check: `tests/numeric/loan-payoff-calculator.mjs`.
Not covered: fees, variable rates, payment timing (assumes end-of-month payments and monthly compounding), minimum-payment rules for credit cards.
