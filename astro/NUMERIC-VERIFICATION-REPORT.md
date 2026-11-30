> **Status as of 2026-11-30 (post-launch):** the corrections and input fixes described here are merged to `main` and live. Browser verification on the launch build: all numeric reference cases pass (`astro/registry/numeric-verification.json`) and the real-typing scan found 0 failing inputs across 511 tools (1,521 inputs). This file is kept as the historical record of what was found and how it was fixed; it is no longer a list of open defects. External reviewer sign-off is still pending for every tier-A tool.

# Numeric verification report: the 25 highest-stakes tools (Stage 90–100, first wave)

Method: for each tool the real component runs in a browser (`node scripts/dev/browser/verify_numeric.mjs`), inputs are set the way a visitor would, and the displayed number is compared with an
**independent reference** written from the published formula or rule (`tests/numeric/_ref.mjs` and one case file per tool in `tests/numeric/`). Sources are cited in each case file.
Results are stored in `astro/registry/numeric-verification.json` (`node scripts/astro_numeric_register.mjs`). Nothing in the repository's tool code was changed.

**Result: 25 tools, 90 reference cases, 70 pass.** Every failing case has an identified cause.
| Status | Tools | Meaning |
| --- | --- | --- |
| verified-pending-signoff | 9 | all reference cases pass and the source was reviewed; limitations listed; **not an expert sign-off** (`signedOffBy` is empty) |
| partial | 2 | only the default state could be checked |
| defect | 4 | a component or content error produces wrong numbers or claims |
| stale | 2 | correct for an old tax year, out of date now |
| input-broken | 8 | typed input is overwritten (`INPUT-DEFECT-REPORT.md`); only default-state arithmetic could be checked |
**Bottom line:** of the 25, only 9 are in a state that could be indexed after a reviewer's sign-off. 8 are unusable, 6 contain wrong or out-of-date numbers, 2 are only partly checked. None of the 25 is "verified" yet.

## Defects (wrong output)
| Tool | Cases | Finding |
| --- | --- | --- |
| gpa-scale-converter | 1/3 | Proportional (ratio) scaling is not how 4.0/4.33 scales relate: an A- average (3.67) is shown as 3.97 on the 4.33 scale and a B (3.0) as 3.25. Weighted 5.0 -> "unweighted" is also not derivable from an average. |
| loan-payoff-calculator | 5/7 | 0% interest shows "Payment Too Low" instead of the payoff time (15,000 at 0% paying 400 is 38 months). Common for promotional loans. |
| sba-7a-loan-calculator | 2/3 | Upfront guaranty fee applied to the WHOLE loan (3% = 15,000 on 500,000); SBA charges it on the guaranteed portion. Tiers and fee schedule change each fiscal year; not confirmed against the SBA notice (secondary sources disagree on the first tier). |
| take-home-pay-paycheck-calculator | 2/6 | Federal tax wrong: bracket bases are 5,394 and 14,678 instead of 5,426 and 17,168.50 (understates $32 at the default, $2,490 at 120,000 salary, $5,966 at 250,000); no brackets above 24%; tax year 2024, Single only. |

## Stale (correct for an old tax year)
| Tool | Cases | Finding |
| --- | --- | --- |
| employee-cost-to-employer-calculator | 3/4 | Social Security wage base hard-coded at 168,600 (2024; 2026 is 184,500): understates about 396 at a 175,000 salary. SUTA assumed on a fixed 10,000 wage base (real bases vary widely by state). |
| payroll-tax-estimator | 4/6 | Correct for tax year 2024 (4/4 reference cases) and says so. Out of date for 2025/2026: standard deduction 14,600 vs 16,100, brackets, Social Security wage base 168,600 vs 184,500. Understates net pay by about 196/year at 60,000 and 725/year at 250,000. |
Sources for the current-year parameters (secondary sources; confirm against the IRS text before changing any tool): [SSA 2026 COLA fact sheet, wage base $184,500](https://www.ssa.gov/news/en/cola/factsheets/2026.html);
[Tax Foundation 2026 brackets](https://taxfoundation.org/data/all/federal/2026-tax-brackets/) (IRS Rev. Proc. 2025-32: standard deduction $16,100 single, $32,200 joint, $24,150 head of household;
single brackets to 12,400 / 50,400 / 105,700 / 201,775 / 256,225 / 640,600). Head-of-household and joint 2026 brackets were not confirmed. SBA fee schedule: sources disagree and the SBA notice was not opened
([overview](https://sbaloanindex.com/sba-guaranty-fee/)).

## Typed input is overwritten (default-state arithmetic only)
| Tool | Cases | Finding |
| --- | --- | --- |
| annual-bonus-tax-withholding-calculator | 1/2 | Typed input is overwritten. Default arithmetic correct. Not handled: 37% mandatory rate above 1,000,000; Social Security wage-base cap; Additional Medicare. |
| debt-service-coverage-ratio-real-estate | 1/2 | Typed input is overwritten. Default arithmetic correct. Wording "APPROVED" overstates a ratio check; debt service of 0 shows DSCR 0. |
| hsa-triple-tax-advantage-calculator | 1/2 | Typed input is overwritten. Default arithmetic correct. Default contribution 4,150 is the 2024 limit (2026 self-only 4,400); FICA saving applies only to payroll-deducted contributions. |
| mortgage-refinance-break-even-calculator | 1/2 | Typed input is overwritten. Default arithmetic correct. Simple payback ignores term reset and interest; a payment that does not fall shows 0 months. |
| overtime-pay-calculator | 1/2 | Typed input is overwritten (wage becomes 1, hours 0). Default-state arithmetic correct (1,392). FLSA weekly 40-hour rule only; no state daily/double-time rules. |
| real-estate-debt-yield-calculator | 1/2 | Typed input is overwritten. Default arithmetic correct. |
| severance-pay-calculator | 1/2 | Typed input is overwritten. Also forces a 1-week minimum (Math.max(1, years x weeks)), so 0 years of service would show 1 week. |
| side-hustle-tax-calculator | 1/2 | Typed input is overwritten. Default correct. SE tax applies 15.3% to all earnings (no Social Security wage-base cap, no 400 minimum); income tax uses one marginal rate on all profit. |

## Verified pending sign-off
| Tool | Cases | Notes |
| --- | --- | --- |
| bad-debt-allowance-calculator | 3/3 | ARITHMETIC ONLY. The 1/3/10/25/50% loss rates are fixed illustrative values; US GAAP (ASC 326) requires the entity's own expected credit losses. |
| compound-interest-calculator | 6/6 | Annual compounding only (stated). Known answer $19,671.51 matches. |
| debt-snowball-avalanche-calculator | 4/4 | Arithmetic matches an independent amortization simulation. CONTENT DEFECT: the title promises snowball/avalanche but the tool models one combined debt at an average APR; no ordering of debts is modeled. |
| debt-to-income-dti-ratio-calculator | 5/5 | Math correct. Wording risk: labels such as "Excellent (Conventional Approved)" and "Fannie Mae guidelines" / "Benchmark < 28%" overstate what a DTI figure decides; thresholds 36/43/50% are rules of thumb. |
| mortgage-loan-calculator | 7/7 | Principal and interest only (no taxes or insurance, stated). Term limited to 30/15/10 years. Known answer $1,199.10 matches. |
| pto-calculator | 5/5 | Assumes an 8-hour workday and no accrual cap. |
| salary-hourly-converter | 5/5 | Fixed 2,080 hours; the page shows hourly/annual ONLY. CONTENT DEFECT: the catalog meta description promises weekly and monthly rates that the tool does not show. |
| sales-tax-calculator | 5/5 | Single flat rate; no per-jurisdiction rates. |
| total-compensation-calculator | 3/3 | Plain sum of the entered components. |

## Partial
| Tool | Cases | Notes |
| --- | --- | --- |
| final-grade-calculator | 1/1 | Default weighted grade 86.70 matches; required-score and what-if tabs reviewed in the source only. |
| gpa-calculator | 1/1 | Default semester checked (3.55); row-by-row typing not scripted. 4.0 scale letter values are the common registrar convention. |

## What this does not establish
- Correctness of the **rules** behind a tool beyond the cases written here (for example state-specific overtime, SUTA wage bases, lender-specific thresholds). Each case file lists its source; an expert reviewer should confirm the sources and add jurisdictions.
- The SEO text of each tool (worked examples, FAQs) was not re-verified; only the arithmetic of the records' worked examples was (92 of 92 evaluable steps consistent, Stage 80–90).
- The other 137 candidate tools (and all 511) are not verified. The same method scales: one case file per tool.

## What changed in the plan
1. Wave 1 produced 6 defects or stale items and 8 unusable tools among the 25: the premise "structurally ready implies fine" is false. Keep every tier A1/A2 tool `noindex` until it is `verified` **and** signed off.
2. A reviewer sign-off step is mandatory before any tool is indexed (the register field `signedOffBy`).
3. A tool is only "ready" if a typed value sticks (`scan_input_sticks.mjs`).
4. Fixes are code changes in frozen files: each defect above needs its own approval, test (the case file is the regression test) and release.
