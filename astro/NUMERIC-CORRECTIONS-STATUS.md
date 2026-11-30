> **Status as of 2026-11-30 (post-launch):** the corrections and input fixes described here are merged to `main` and live. Browser verification on the launch build: all numeric reference cases pass (`astro/registry/numeric-verification.json`) and the real-typing scan found 0 failing inputs across 511 tools (1,521 inputs). This file is kept as the historical record of what was found and how it was fixed; it is no longer a list of open defects. External reviewer sign-off is still pending for every tier-A tool.

# Numeric corrections: status of the six approved fixes (Stage 90–100 follow-up)

**Branch `fix/numeric-corrections` (local, from production `86c831d`), seven numeric corrections plus a content commit, one independent commit per tool, each with an independent reference, a primary source, boundary tests and a documented before/after (`docs/numeric-corrections/` on that branch). Not pushed, merged or deployed. No tool has a reviewer sign-off.**

| # | Tool | Commit | Source (primary) | Tests | Result in the browser (combined build) |
| --- | --- | --- | --- | --- | --- |
| 1 | take-home-pay-paycheck-calculator | `96a61be` | IRS Rev. Proc. 2025-32 Table 3 + section 4.14; IRS Pub 15 (2026); IRC 3101(b)(2) | 10 unit tests: every IRS bracket boundary +/- $1, 32% bracket, 2024 regression values, FICA cap, pre-tax treatment, net reconciliation | 7/7 cases |
| 2 | loan-payoff-calculator | `414f7ca` | standard amortization formula; reference = month-by-month simulation | 11 tests incl. 0% interest, never repaid, zero balance, NaN | 7/7 |
| 3 | gpa-scale-converter | `26f2531` + `058e6c2` | registrar pages: Arizona State, Iowa, Acadia (A+ 4.33), Nebraska, Illinois (A+ 4.00), Rice | 24 tests (12 grade points both directions, A- case, cap, notes) | 3/3 |
| 4 | sba-7a-loan-calculator | `9952912` | **SBA Information Notice 5000-881797 (FY2027, effective 2026-10-01)** read in full; 5000-872051 (FY2026, expired 10/1/26); sba.gov 7(a) terms (85%/75% guaranty, maximum rates) | 9 tests, every tier and boundary by hand | 3/3 |
| 5 | payroll-tax-estimator | `8ade9be` | IRS Rev. Proc. 2025-32 Tables 1-3 and section 4.14; IRS Pub 15 (2026) | 15 tests: IRS table values at every boundary for all three filing statuses, wage base, Additional Medicare, 2024 kept | 5/5 |
| 6 | employee-cost-to-employer-calculator | `6b497db` | IRS Pub 15 (2026): $184,500 wage base | 6 tests | 4/4 |
| 7 | **side-hustle-tax-calculator** (approved in the follow-up) | `e90f87a` | **IRS Schedule SE (Form 1040) 2026** (lines 4a, 7, 8a-8d, 9-13) and **Form 8959 Part II**, both read in full | 18 unit tests: below the base, the $400 rule, crossing and above the base, other W-2 Social Security wages (partial, at the base, above it), Medicare, Additional Medicare with and without wages, $250,000 reference reproduced by two routes | browser cases updated (4) |
| - | salary-hourly-converter, debt payoff (descriptions) | `3c6cc89` | n/a (content) | catalog tests 15 pass | n/a |

**Browser results on the final combined build** (hotfix incl. draft-while-focused + numeric branches merged in a throwaway worktree, production-style Vite build, real browser): **92 of 92 reference cases pass (was 70 of 90 on production-equivalent code).** The side-hustle fix, approved afterwards, closes the one earlier failure.
Combined test suite: 20 files, **221 tests pass**; `tsc` clean. The two branches merge with no conflicts.

## Before / after highlights
- take-home pay, $120,000 salary: federal tax 15,848 (wrong) -> 18,338.50 (correct 2024) -> under 2026 rules per the tests; the old tool had no brackets above 24%.
- loan payoff at 0%: "Payment Too Low" -> 38 months. GPA 3.67 to the 4.33 scale: 3.97 -> 3.67. SBA fee on a $500,000 loan: $15,000 -> $11,250 (75% guaranteed x 3%).
- payroll, $60,000 single: standard deduction $14,600 -> $16,100, federal tax $5,216 -> $5,020, net paycheck $4,182.83 -> $4,199.17 a month. Employer Social Security at a $175,000 salary: +$396.80.

## Side-hustle tax correction (seventh fix, approved)
The tool applied 15.3% to everything. The correction follows Schedule SE line by line: 92.35% of net profit; Social Security 12.4% only on the **smaller of SE earnings or ($184,500 minus Social Security wages from other employment)**; Medicare 2.9% with no limit; the $400 minimum; the one-half deduction; and the Additional Medicare Tax of Form 8959 shown separately (not deductible). A new input, **Social Security wages from your regular job (W-2 box 3)**, uses up the wage base first, so the cap is not applied independently of other employment.
**The $250,000 reference ($29,573) is independently reproduced:** SE earnings 230,875; Route A (form lines) 22,878.00 + 6,695.375 = **29,573.375**; Route B (separate algebra in the test) 15.3% x 184,500 + 2.9% x 46,375 = **29,573.375**. The old tool showed $35,324 (+$5,750.50). With 100,000 of W-2 Social Security wages and 100,000 net, the tax is $13,156.15 (the independent-cap shortcut would overstate it by $973.40). Details: `docs/numeric-corrections/side-hustle-tax-calculator.md` on the branch.

## SBA: what is resolved and what is not
**Resolved from the SBA's own FY2027 notice:** fee basis (guaranteed portion), tiers by gross loan amount (2% / 3% / 3.5% to $1M of guaranteed then 3.75%), short-maturity 0.25%, guaranty "up to" 85% / 75% (sba.gov).
**Unresolved (documented, not modelled):** fee waivers and reductions (veteran Express, manufacturers and other FY2027 relief: reported by secondary sources, not read in the notice), the actual per-loan guaranty percentage, Working Capital Pilot / Export loans, the 90-day rule, whether the fee is financed, and the October 1 expiry of the schedule. An SBA specialist must review before any sign-off.

## Remaining unresolved formula questions
1. **Employer cost:** SUTA wage base is an assumed $10,000 for every state; real bases differ widely. Needs a state table with sources, or an input.
2. **GPA converter:** the 5.0 weighted <-> 4.0 unweighted conversion is an approximation (proportional) that an average cannot support; A+ value is institution-specific.
3. **Payroll / take-home:** annualised-bracket estimate, not Publication 15-T percentage-method withholding; Single-only take-home; pre-tax items assumed not to reduce FICA. A CPA must confirm the intended method.
4. ~~side-hustle-tax-calculator SE cap~~: corrected (see above). Remaining: federal and state income tax use one marginal rate on all adjusted profit; a CPA must say whether that simplification is acceptable.
5. **Other tools with 2024 constants** may exist (the HSA default contribution is the 2024 limit of $4,150; 2026 self-only is $4,400 per secondary sources). A search for hard-coded year-specific constants across all tools has not been done.

## Product defects (content), logged
| Tool | Type of fix | Status |
| --- | --- | --- |
| salary-hourly-converter: description claimed weekly/monthly (and daily) rates the tool does not show | content correction | **done** (`3c6cc89`); optional functional enhancement documented |
| debt-snowball-avalanche-calculator: claimed a snowball vs avalanche comparison, models one combined balance | content correction now + **functional change required** to deliver the promise | content **done**; functional specification in `docs/numeric-corrections/product-defects-salary-hourly-and-debt-snowball.md` |

## Reviewer package
`astro/REVIEWER-PACKAGE.md`: qualifications (US CPA/EA; SBA 7(a) specialist; registrar/credential evaluator), representative outputs generated from the corrected engines, a per-tool checklist and open questions. **No reviewer has been named and no sign-off is claimed.**


---

# Update 2026-11-21: audit corrections (approved) on `fix/numeric-corrections`, head `e56e125`, all local, nothing pushed

| Finding | Tool | Commit | Primary source read | Tests | Status |
| --- | --- | --- | --- | --- | --- |
| 3 | roth-ira-growth-calculator | `9c3cd1d` | IRS IR-2025-111 / Notice 2025-67; Pub 590-A Worksheet 2-2 | 22 | corrected |
| 7 | ebay-final-value-fee-calculator | `063abf9` | eBay selling-fees page (undated, read 2026-11-21) | 9 | corrected; Top Rated 10% toggle unconfirmed |
| 4 | stock-option-exercise-calculator | `6610dc6` | IRS Rev. Proc. 2025-32; Form 6251 instructions | 14 | corrected (2026 only) |
| 5 | hsa-triple-tax-advantage-calculator | `4f0ecf8` | IRS Rev. Proc. 2025-19 (read in full): $4,400 / $8,750 | 6 | corrected |
| 6 | annual-bonus-tax-withholding-calculator | `5acee87` | IRS Pub 15 (2026): 22% / 37% over $1M; SS base $184,500; Form 8959 | 10 | corrected; content record still cites 168,600 (content owner) |
| 10 | sba-7a-loan-calculator | `eb396d4` | FRED DPRIME (Federal Reserve): prime 7.00% on 2026-11-09 | n/a (default) | default made a dated, editable assumption |
| 15 | law-school-gpa-calculator | `7e3d82e` | LSAC conversion table on LawHub: A+ 4.33 confirmed | n/a | mapping verified, "official" removed |
| 20 | overtime, FMLA, severance, PTO | `e56e125` | n/a | n/a | federal-only notes added; state rules not modelled |

Not corrected, with the reason:
- 8 etsy-fee-calculator: etsy.com/legal/fees returned 403; secondary sources agree with the current values. Unverified.
- 9 SUTA wage bases: DOL and EY tables were not retrievable as text. Sample state figures seen in secondary summaries (MN 44,000; AK 54,200; WA 78,200; AZ 8,000; CT 20,400) show the 10,000 assumption is wrong for many states; no state table added because I cannot cite a primary source per state. The assumption stays visible and editable.
- 11 mortgage defaults: illustrative examples. Freddie Mac PMMS (30-year) was 7.28% on 2026-11-19; the default is 6.5%. Not a calculation defect; not changed.
- 12 other platform fees: Stripe 2.9% + 30 cents matches Stripe's page (undated). PayPal page blocked (403). Others not yet read.
- 14, 16, 17, 18 academic tools: need a credential evaluator or the issuing bodies' tables; unverified.
- 19 content records repeating 2024 figures: content owner after the fixes ship (not altered, per the content-ownership restriction).
Full suite on the branch: 22 files, 252 tests pass; `tsc` clean. Per-tool register of all 194 dependent tools: `NUMERIC-AUDIT-REGISTER.md` (20 resolved, 30 triaged but unverified, 144 not yet reviewed).
