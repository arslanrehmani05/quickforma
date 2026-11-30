> **Status as of 2026-11-30 (post-launch):** the corrections and input fixes described here are merged to `main` and live. Browser verification on the launch build: all numeric reference cases pass (`astro/registry/numeric-verification.json`) and the real-typing scan found 0 failing inputs across 511 tools (1,521 inputs). This file is kept as the historical record of what was found and how it was fixed; it is no longer a list of open defects. External reviewer sign-off is still pending for every tier-A tool.

# CRITICAL defect: 150 tools overwrite what the visitor types (found in Stage 90–100)

**This is a bug in the live production site today, not a migration regression.** The migration preserved it, and the parity tests could not see it because they compare two builds with each other
(both are equally broken). It was found while verifying calculator numbers: typing 12 into the wage field of the overtime calculator leaves the field showing `1`.

## What happens
Tool components pass `onChange={(val) => setX(Math.max(1, Number(val) || 0))}` to the shared `InputField`. `InputField` (`src/components/ui/InputField.tsx`) forwards `onChange` unchanged to a native
`<input>`, so `val` is the React **event object**, not the typed text. `Number(event)` is `NaN`, `NaN || 0` is `0`, so the state is reset to the minimum (0 or 1) on every keystroke and React puts that value back
into the field. The visitor can never enter a number.
| Observed | Evidence |
| --- | --- |
| Overtime calculator, wage field set to 12 | field shows `1`; result drops from $1,392 to $58 |
| Same test on **www.quickforma.com** (production) | identical: field shows `1`, total `$58.00` |
| Source of the affected files | byte-identical to `main` (`git diff main..astro-migration` on `InputField.tsx` and the component is empty) |

## Scale (`node scripts/dev/browser/scan_input_sticks.mjs`, all 511 tools, Astro build)
- **150 of 511 tools** (29%) do not keep a typed value; **143** of them in every input.
- Cause identified in **147** of the 150: 600 `onChange` handlers in 147 component files that treat the argument as a value. The other 3 (`quarter-to-semester-gpa-calculator`, `sat-act-concordance-calculator`, `transfer-credit-gpa-calculator`) did not match the pattern; some may be legitimate range clamping of my test value 7 and were not diagnosed.
- Production check: for 25 tools (all 19 affected "ready" tools plus 6 controls) the live site and the Astro build agree 25 of 25.
| Group | Affected |
| --- | --- |
| Structurally "ready" tools (61) | **19** |
| Ready content with metadata pending (101) | 0 |
| Generic-template tools (339) | 131 |
| Numeric tier A (finance, pay, tax, lending, grades) | 62 |
| Numeric tier B (business decision math) | 88 |
Full list with per-tool counts: `astro/registry/input-defect-tools.generated.json`. The 19 affected "ready" tools: inventory-turns-days-sales-calculator, chargeback-fee-loss-calculator, cross-border-currency-conversion-fee,
print-on-demand-pod-margin-calculator, warehouse-storage-cbm-calculator, supplier-volume-discount-break-even, omnichannel-channel-margin-compare, amazon-repricing-margin-calculator, woocommerce-profit-calculator,
debt-service-coverage-ratio-real-estate, mortgage-refinance-break-even-calculator, real-estate-debt-yield-calculator, severance-pay-calculator, overtime-pay-calculator, annual-bonus-tax-withholding-calculator,
side-hustle-tax-calculator, burn-multiple-calculator, gross-margin-return-on-investment-gmroi, hsa-triple-tax-advantage-calculator.

## Why the gates did not catch it
The readiness gate measures structure (sections, FAQs, words, metadata). Nothing measures whether a calculator accepts input. The default state renders a correct-looking result, so every earlier test
(default-state parity, 3-vector parity, behaviour parity) passed. **A readiness tier of "ready" therefore did not mean "works".**

## Impact
- 150 tools cannot be used with real input; a visitor sees a calculator that "jumps". Bounce, trust and any ad or lead goal are affected, and indexing these pages invites search traffic to broken tools.
- Of the 25 highest-stakes tools, 8 are affected (overtime, severance, bonus withholding, side-hustle tax, HSA, DSCR, refinance break-even, debt yield).

## Fix options (NOT applied: `src/components/**` is frozen in this migration; needs approval)
1. **Recommended: add an explicit value callback and codemod the call sites.** Add `onValueChange?: (value: string) => void` to `InputField`, call it from the input's native `onChange` with `e.target.value`, then replace
   `onChange={(val) =>` with `onValueChange={(val) =>` in the 147 files (600 mechanical replacements; the handlers already expect a value). Verification: `scan_input_sticks.mjs` must report 0 stuck tools (3 to review), and
   `verify_numeric.mjs` cases marked `INPUT DEFECT` must pass. Low risk, small diff per file.
2. Make `InputField` coerce: a compatibility shim that hands handlers an object that is both the event and its value (`valueOf` returning the input text). Smaller change, but a clever hack that hides the type error; not recommended.
3. Do nothing in code and set the 131 + 19 affected pages to `noindex` until fixed. This only limits the damage.
**Timing:** because the defect is live now and independent of the migration, it deserves a hotfix on `main` (production deployment, separate approval) rather than waiting for the cutover. The fix is also needed for the Astro site to be launch-worthy.

## Detector (reusable)
`node scripts/dev/browser/scan_input_sticks.mjs out.json` (Astro build) or `... --live https://www.quickforma.com`; `IDS=a,b,c` limits it to named tools. Add it to the release checklist: **a tool is not "ready" unless a typed value sticks.**
