# Functional specification: multi-debt snowball and avalanche calculator

**Specification only. Nothing is implemented.** Target tool: `debt-snowball-avalanche-calculator` (URL and keywords unchanged). Today the tool models ONE combined balance at an average APR with one minimum and one extra payment, so it cannot compare the two strategies.

## 1. User goal
"I have several debts. In which order should I pay them, and how much faster and cheaper is snowball or avalanche than paying only the minimums?" The page must show, for the same monthly budget: months to debt-free, total interest, payoff order with the month each debt is cleared, and the difference between strategies.

## 2. Inputs
| Input | Rules |
| --- | --- |
| Debts (list, 1 to 15 rows, add and remove) | per row: **name** (text, optional, default "Debt N"), **balance** (number, > 0, max 10,000,000), **APR %** (number, 0 to 100, decimals allowed, 0 allowed), **minimum monthly payment** (number, >= 0) |
| **Total monthly budget** | number >= the sum of the minimums. Default = sum of minimums + 0. The extra above the minimums is the "snowball amount" |
| Strategy to highlight | snowball, avalanche, or both (default both) |
| Optional: monthly extra lump (one-off) | out of scope for v1 (listed under future work) |
All inputs use `InputField` with the draft-while-focused behaviour (typed values are never rewritten while editing; bounds explained on blur).
Validation messages (plain language): budget below the sum of minimums ("Your budget must cover every minimum payment: at least $X"); a minimum that does not cover the first month's interest ("Debt N never pays off with this minimum; the extra budget may cover it"); balance zero or empty rows are ignored with a note.

## 3. Method (the engine is a pure function, unit-tested; no UI logic inside)
Monthly simulation until every balance is 0 or the horizon (600 months) is reached:
1. For each debt with balance > 0, interest for the month = balance x APR / 12; add it to the balance.
2. Pay the **minimum** on every open debt (or the balance plus interest if smaller).
3. The **extra** = budget - sum of minimums actually paid this month (minimums of cleared debts are freed and **roll forward** into the extra: this is what makes the snowball work). Apply the whole extra to the **target debt**; if the target is cleared with money left over, the remainder goes to the next target in the same month.
4. Order of targets: **snowball** = lowest current balance first (tie: higher APR, then list order); **avalanche** = highest APR first (tie: lower balance, then list order). Targets are re-evaluated each month.
5. Record: month each debt reaches 0, interest paid per debt and in total, the balance trajectory.
6. Also compute the **minimums-only baseline** (no extra, freed minimums not rolled) to show savings against doing nothing; if any debt never pays off under minimums, say so instead of showing infinity.
Rounding: all arithmetic in floating point; money is rounded to cents only for display; the final payment of a debt is exactly the remaining balance.

## 4. Outputs
- Summary: months to debt-free and total interest for snowball and avalanche; the difference ("Avalanche saves $X and Y months" or "Same result" when they tie).
- Payoff order table per strategy: order, debt name, month cleared, interest paid on that debt.
- Balance-over-time chart (two lines, total balance) and a month-by-month schedule table (collapsed, exportable as CSV).
- Plain-language caveat: results are estimates; rates assumed fixed; no new charges, fees, penalties or promotional-rate expiry; the psychological reason people choose snowball is not modelled.

## 5. Acceptance tests (independent reference)
Reference implementation written separately from the engine (a second simulator or a spreadsheet), compared to the cent:
1. Single debt: equals the standard amortization result (matches `monthsToPayoff` and the existing tool's single-balance output).
2. Two debts with equal APR: snowball and avalanche give identical totals.
3. Classic case (small balance low APR, large balance high APR): avalanche total interest < snowball total interest; snowball clears the small debt first (assert the order).
4. Budget exactly equal to the minimums: no snowball effect; each debt follows its own amortization (compare with single-debt results).
5. Rolled-forward minimums: after the first debt clears, its minimum moves to the next target (assert the month totals).
6. Overflow of the extra across two debts in one month.
7. Zero-APR debts; a debt that never pays off with its minimum alone but is cleared once extra is applied; a budget too low (validation error, not a result).
8. Property tests: total paid = total principal + total interest; balances never negative; interest never negative; strategy totals never worse than the minimums-only baseline when the budget is at least the minimums.
9. Boundary inputs: 15 debts, balances to 10,000,000, APR 0 and 100, decimal APR 19.99.
10. UI (browser, real typing): add and remove rows, type 150 into a minimum field, clear and re-enter, decimals, below/above bounds with notices, keyboard navigation, mobile viewport.

## 6. Content and SEO
Rewrite the page copy, FAQ and worked example from the engine's output (project rule: worked examples are generated from the tool, not typed). The metadata corrected earlier ("extra payments on combined debt") is replaced by "compare debt snowball and debt avalanche" **only when this tool ships**. Until then the description must not promise the comparison.

## 7. Open questions for the owner
1. Maximum number of debts (15 proposed). 2. Is a one-off lump sum needed in v1? 3. Should the tool also keep the current "single combined balance" quick mode as a tab? 4. Currency and locale (USD assumed). 5. Whether to add a "debt-free date" using the visitor's current month.

## 8. Effort estimate (not measured)
Engine and tests 0.5 to 1 day; UI with list editing, chart and table 1 to 1.5 days; browser tests and copy 0.5 day.
