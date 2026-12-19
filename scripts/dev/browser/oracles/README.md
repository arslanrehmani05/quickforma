# Random-input oracle checks for tool pages

These scripts open the built tool pages in a real browser, type random but valid inputs, and compare what the page shows
with an independent calculation written in the script (not the tool's own code). They go further than the worked-example
check: the documented example only proves one set of inputs.

| Script | Tools | What the oracle is |
| --- | --- | --- |
| `gpa-table-oracle.cjs` | college, graduate school, STEM major, business major, law school GPA | credit-weighted average of the grade points shown in the page's own grade list (or the standard 4.0 scale), with 3 to 6 courses added at random |
| `grade-weighting-oracle.cjs` | weighted grade, middle school grade, transfer credit GPA, high school GPA | weight-normalized average; credit-weighted GPA; unweighted and weighted (+1.0 AP/IB, +0.5 honors) high school GPA |
| `math-science-oracle.cjs` | quadratic, 2x2 system, 2x2 matrix, trigonometry, Ohm's law, vectors, sequences, Gibbs energy, boiling/freezing point, cubic integral, partial fractions, p-value | the textbook formula for each |
| `finance-ops-oracle.cjs` | car loan, compound interest, net worth, dropshipping margin, restocking fee, order cancellation, CPM, bundle pricing, bin utilization, overhead allocation, aspect ratio | the standard formula for each |
| `planning-oracle.cjs` | 50/30/20 budget, curved grade (square root), roommate rent split, chi-square goodness of fit | the budget targets and percentages; 10 times the square root of the score; rent shares weighted by square footage with a 15% private-bathroom uplift; the chi-square statistic, degrees of freedom and p-value (regularized incomplete gamma) |
| `semester-oracle.cjs` | NPV/IRR, retirement nest egg, semester grade (final exam solver), cumulative GPA, pass/fail GPA impact | NPV and bisection IRR; monthly-compounded future value with inflation and safe-withdrawal income; weighted standing and required final score; credit-weighted cumulative GPA (default course grades); GPA with and without the elective (default grade B-) |
| `real-estate-gpa-oracle.cjs` | BRRRR, SKU profitability, AP/IB/honors GPA, medical school (BCPM) GPA | refinance cash-out and net cash flow (rent - mortgage - operating expenses); total profit, units, revenue and margin; weighted and unweighted GPA with the standard +1.0/+0.5 policy; BCPM, non-science and cumulative GPA (default course categories and grades) |
| `lease-oracle.cjs` | lease vs buy, equipment lease, commercial (NNN) lease, real estate IRR | ten-year NPV of buying (50% terminal equity credit) and leasing; payment = cost x lease rate factor, total and premium; NNN monthly rent split; bisection IRR, profit and equity multiple |

Run (from outside the repo: `npm install playwright-core`, serve the build with `npx astro preview --port 4329`):

    CHROME_PATH=/path/to/chrome node scripts/dev/browser/oracles/gpa-table-oracle.cjs
    node scripts/dev/browser/oracles/finance-ops-oracle.cjs car-loan-payment-calculator,cpm-ad-cost-calculator   # optional tool list

Each line prints `trials N, mismatches M`; a mismatch prints the inputs, the expected values and the ones that were not found on the page.

Notes on tolerance: the oracle accepts the number the page prints (it often rounds to 1 or 2 decimals, or to whole dollars),
and treats a minus sign and a "-$" prefix alike. A mismatch is a lead to read the page, not proof of a bug: while writing these,
four apparent mismatches were display rounding, one was a sign convention, and one was a real gap (the order cancellation
calculator computed a total cancellation rate but did not always show it).
