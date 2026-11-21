# Input hotfix: result, coverage and remaining failures (Stage 90–100 follow-up)

**Branch `hotfix/input-onvaluechange`, commit `02a729b`, based on the exact production commit `86c831d` (origin/main). Local only: not pushed, not merged, not deployed.** The migration branch is untouched.
(Local `main` is behind production; the base is `origin/main` = the commit Vercel serves.)

## What the fix is
- `src/components/ui/InputField.tsx`: new `onValueChange(value: string)` prop that receives `event.target.value`; `onChange` keeps its native meaning. No behaviour change for handlers that already used the event.
- Codemod (`scripts/codemods/inputfield-onchange-to-onvaluechange.cjs`, TypeScript AST, idempotent): renamed `onChange` to `onValueChange` on exactly the handlers that the AST proves are on `<InputField>` and use their argument as a value: **600 handlers in 147 files**, 0 ambiguous. Diff: 155 files, +848/-600.
- Scan of all 2,012 `onChange` handlers in `src/` (AST): 600 InputField handlers used the argument as a value (the bug); the other 783 InputField handlers and the 625 native inline `<input>`/`<select>`/`<textarea>` handlers use the event correctly and were not touched (3 native handlers are passed by reference and were not analysed).

## Evidence
| Check | Result |
| --- | --- |
| `tsc --noEmit` on the hotfix branch | 0 errors (production baseline also 0) |
| Unit tests (`tests/ui/InputField.test.ts`, 7) | typed value delivered, decimals, clearing, `onChange` still receives the event, both callbacks together, no handler attached when none is given |
| Static guard (`tests/ui/inputFieldHandlers.test.ts`, 2) | fails if any `<InputField onChange>` handler treats its argument as a value; **proved to fail on production code** (4 offenders in one restored file) and pass after |
| Full production suite on the hotfix branch | 14 files, 121 tests pass |
| Real typing, targeted run (202 tools: the 150 affected + 52 unaffected controls; typing over a selection, real key events, 3 inputs per tool) | **production baseline: 150 of 150 affected tools fail, 0 of 52 controls fail. Hotfix build: 0 controls fail; typing now works in the 150 affected tools** (the select-and-type test; see the bound-aware result below for the 48 that still have a second defect) |
| Bound-aware scan, all 511 tools (value inside each input's own range) | 62 tools cannot accept a valid value; 48 of them are in the original 150, so **102 of the 150 are fully usable** after the hotfix and 48 still have the second defect; 14 other tools have it alone |
| The 8 highest-stakes tools that were unusable (overtime, severance, bonus withholding, side-hustle tax, HSA, DSCR, refinance, debt yield) | all accept typing and pass their numeric cases on the combined build (89 of 90 cases overall). **Caveat:** 4 of the 8 (severance-pay, annual-bonus-tax-withholding, hsa-triple-tax-advantage, real-estate-debt-yield) still have the second defect on some inputs |
| The 3 tools that did not match the pattern | quarter-to-semester-gpa-calculator and transfer-credit-gpa-calculator are correct (my test value 7 was outside their 0–4 range; typed 12/3.5 and 30/3.5 work); **sat-act-concordance-calculator has the second defect** (typing 1200 gives 1600) |

## Remaining failures (individually listed): a SECOND, separate defect: a bound applied on the first keystroke
Handlers clamp to the minimum on every keystroke (`Math.max(100, Number(v))`), so the first digit of a valid value is replaced by the minimum and the rest is appended: typing 150 into a field with minimum 100 gives **10050**; 1500 into min 1000 gives **1000500**; SAT 1200 gives 1600. The event bug used to hide it.
A bound-aware scan over all 511 tools on the hotfix build (`scripts/dev/browser/verify_typing_inrange.mjs`, a value inside each input's own range typed with real key events): **62 tools (89 inputs) cannot accept a valid value**; 48 of them are in the original 150, **14 are not** (this defect alone, in production today). Static estimate: 97 handlers in 66 component files apply a lower bound >1 or a fraction on every keystroke.
By readiness: 7 "ready" tools (cross-border-currency-conversion-fee, warehouse-storage-cbm-calculator, supplier-volume-discount-break-even, real-estate-debt-yield-calculator, severance-pay-calculator, annual-bonus-tax-withholding-calculator, hsa-triple-tax-advantage-calculator), 55 generic. By numeric tier: A 22, B 27, C 13.

### In the original 150 (hotfix fixes the event bug; this defect remains)
| Tool | Failing inputs | Readiness | Tier | Example (typed -> shown) |
| --- | --- | --- | --- | --- |
| sat-act-concordance-calculator | 1/1 | hold-generic | A | 1000 -> 1600 (min 400, max 1600) |
| minimum-advertised-price-map-calculator | 1/4 | hold-generic | B | 0 -> 0.01 (min 0.01, max -) |
| shipping-container-load-calculator | 1/4 | hold-generic | B | 0.2 -> 0.12 (min 0.1, max -) |
| square-pos-processing-fee-calculator | 1/2 | hold-generic | B | 0.8 -> 0.58 (min 0.5, max -) |
| cross-border-currency-conversion-fee | 1/4 | ready | B | 0 -> 0.0001 (min 0.0001, max -) |
| amazon-storage-fee-calculator | 3/4 | hold-generic | B | 0.2 -> 0.12 (min 0.1, max -) |
| product-packaging-dimensional-calculator | 1/4 | hold-generic | B | 0.2 -> 0.12 (min 0.1, max -) |
| warehouse-storage-cbm-calculator | 1/4 | ready | B | 0.2 -> 0.12 (min 0.1, max -) |
| retail-markdown-clearance-calculator | 1/4 | hold-generic | B | 0 -> 0.01 (min 0.01, max -) |
| re-stocking-fee-calculator | 1/4 | hold-generic | B | 0 -> 0.01 (min 0.01, max -) |
| supplier-volume-discount-break-even | 2/4 | ready | A | 0 -> 0.01 (min 0.01, max -) |
| kanban-card-quantity-calculator | 1/4 | hold-generic | B | 0.2 -> 0.12 (min 0.1, max -) |
| standard-cost-variance-calculator | 2/4 | hold-generic | B | 0 -> 0.01 (min 0.01, max -) |
| process-capability-cp-cpk-calculator | 1/4 | hold-generic | B | 0 -> 0.0001 (min 0.0001, max -) |
| batch-size-economic-production | 2/4 | hold-generic | B | 18001.5 -> 2.580015 (min 12001, max -) |
| order-picking-route-time-calculator | 1/4 | hold-generic | B | 0.8 -> 0.58 (min 0.5, max -) |
| spare-parts-inventory-safety-stock | 1/4 | hold-generic | B | 0.2 -> 0.12 (min 0.1, max -) |
| warehouse-forklift-fleet-calculator | 1/4 | hold-generic | B | 0.8 -> 0.58 (min 0.5, max -) |
| energy-consumption-cost-calculator | 2/4 | hold-generic | B | 0.2 -> 0.12 (min 0.1, max -) |
| industrial-electricity-peak-demand-cost | 1/4 | hold-generic | B | 0 -> 0.01 (min 0.01, max -) |
| manufacturing-takt-vs-cycle-time | 1/4 | hold-generic | B | 0.2 -> 0.12 (min 0.1, max -) |
| changeover-downtime-cost-calculator | 1/4 | hold-generic | B | 0.2 -> 0.12 (min 0.1, max -) |
| sqc-x-bar-r-control-chart | 1/3 | hold-generic | B | 0 -> 0.01 (min 0.01, max -) |
| niosh-lifting-equation-calculator | 2/4 | hold-generic | B | 15 -> 105 (min 10, max -) |
| scrap-recycling-salvage-calculator | 2/4 | hold-generic | B | 0 -> 0.01 (min 0.01, max -) |
| brrrr-strategy-calculator | 1/4 | hold-generic | A | 70 -> 90 (min 50, max 90) |
| home-equity-line-of-credit-heloc | 1/4 | hold-generic | A | 72.5 -> 95 (min 50, max 95) |
| real-estate-debt-yield-calculator | 1/3 | ready | A | 15 -> 25 (min 5, max 25) |
| pay-per-click-ppc-budget-calculator | 2/4 | hold-generic | B | 150 -> 10050 (min 100, max -) |
| cost-per-acquisition-target-calculator | 1/3 | hold-generic | B | 15 -> 105 (min 10, max -) |
| lead-scoring-threshold-calculator | 1/3 | hold-generic | B | 55 -> 100 (min 10, max 100) |
| podcast-ad-cpm-calculator | 1/3 | hold-generic | B | 150 -> 10050 (min 100, max -) |
| severance-pay-calculator | 2/4 | ready | A | 0.2 -> 0.12 (min 0.1, max -) |
| full-time-equivalent-fte-calculator | 1/3 | hold-generic | A | 30 -> 200 (min 20, max -) |
| 401k-employer-match-calculator | 1/4 | hold-generic | A | 1500 -> 1000500 (min 1000, max -) |
| stock-option-exercise-calculator | 2/3 | hold-generic | A | 0 -> 0.01 (min 0.01, max -) |
| annual-bonus-tax-withholding-calculator | 1/2 | ready | A | 150 -> 10050 (min 100, max -) |
| glassdoor-salary-benchmark-calculator | 4/4 | hold-generic | A | 1500 -> 1000500 (min 1000, max -) |
| employee-retention-rate-calculator | 1/3 | hold-generic | A | 75 -> 1.5 (min 0, max 150) |
| internal-pay-equity-calculator | 4/4 | hold-generic | A | 1500 -> 1000500 (min 1000, max -) |
| simple-savings-goal-calculator | 1/4 | hold-generic | A | 150 -> 10050 (min 100, max -) |
| inflation-purchasing-power-calculator | 2/3 | hold-generic | A | 15 -> 105 (min 10, max -) |
| roth-ira-growth-calculator | 1/4 | hold-generic | A | 0.2 -> 0.12 (min 0.1, max -) |
| credit-card-minimum-payment-calculator | 2/3 | hold-generic | A | 15 -> 105 (min 10, max -) |
| fire-financial-independence-calculator | 1/4 | hold-generic | A | 1500 -> 1000500 (min 1000, max -) |
| college-savings-529-calculator | 1/4 | hold-generic | A | 0.2 -> 0.12 (min 0.1, max -) |
| hsa-triple-tax-advantage-calculator | 3/4 | ready | A | 4200 -> 8300 (min 100, max 8300) |
| compound-annual-growth-rate-cagr | 1/3 | hold-generic | A | 0.2 -> 0.12 (min 0.1, max -) |

### NOT in the original 150 (production defect that exists on its own)
| Tool | Failing inputs | Readiness | Tier | Example (typed -> shown) |
| --- | --- | --- | --- | --- |
| z-score-calculator | 1/3 | hold-generic | C | 0 -> 1 (min 0.001, max -) |
| hypothesis-test-calculator | 1/4 | hold-generic | C | 0 -> 1 (min 0.01, max -) |
| confidence-interval-calculator | 1/3 | hold-generic | C | 0 -> 1 (min 0.01, max -) |
| moles-molarity-calculator | 2/3 | hold-generic | C | 0 -> 1 (min 0.01, max -) |
| stoichiometry-percent-yield-calculator | 1/2 | hold-generic | C | 0 -> 1 (min 0.01, max -) |
| work-energy-power-calculator | 1/4 | hold-generic | C | 0.2 -> 1.2 (min 0.1, max -) |
| t-test-calculator | 1/4 | hold-generic | C | 0 -> 0.001 (min 0.001, max -) |
| half-life-calculator | 1/3 | hold-generic | C | 0 -> 0.0001 (min 0.0001, max -) |
| solution-concentration-converter | 3/4 | hold-generic | C | 0.2 -> 0.12 (min 0.1, max -) |
| thermodynamics-gibbs-calculator | 1/3 | hold-generic | C | -409.7 -> 0409.7 (min -273.15, max -) |
| centripetal-force-calculator | 2/3 | hold-generic | C | 0 -> 0.01 (min 0.01, max -) |
| gravitational-force-calculator | 1/3 | hold-generic | C | 0 -> 0.001 (min 0.001, max -) |
| heat-transfer-calorimetry-calculator | 3/4 | hold-generic | C | 0 -> 0.001 (min 0.001, max -) |
| dividend-yield-payout-calculator | 1/3 | hold-generic | A | 0 -> 0.01 (min 0.01, max -) |
Full machine-readable list: `astro/registry/keystroke-bound-defect-tools.generated.json`.

## Recommended follow-up (needs approval; NOT done)
Fix at the source, once, in `InputField`: keep what the visitor is typing as local draft text while the field has focus, call `onValueChange` with the draft, and show the parent's (clamped) value again on blur. That removes the defect for every tool without touching 97 handlers and also makes clearing and decimals natural. Alternative: remove lower-bound clamps from keystroke handlers and clamp when computing. Acceptance: `verify_typing_inrange.mjs` reports 0 failing tools.

## How to ship (when separately approved)
1. Review the diff (155 files; the codemod makes it mechanical). 2. Preview deployment of the hotfix branch built from production settings (it is a branch of `main`, so a Vercel preview is produced automatically if pushed; **pushing is blocked until the token is remediated**). 3. Run `verify_typing.mjs` and `verify_typing_inrange.mjs` on the preview. 4. Merge to `main` = production deploy (separate approval); rollback = revert commit or Vercel instant rollback (rehearsed).
