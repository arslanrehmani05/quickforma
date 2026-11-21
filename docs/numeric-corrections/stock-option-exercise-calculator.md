# stock-option-exercise-calculator: 2026 AMT instead of a flat 28%

**Verified defect (audit finding 1):** the tool charged a flat 28% of the spread and called it "AMT". Real AMT is the amount by which tentative minimum tax (after an exemption, phased out at high income, at 26% up to a break point and 28% above it) exceeds regular tax, so a flat 28% is wrong in both directions (too high with a large exemption; irrelevant when regular tax is higher), and it ignored whether the options are ISOs or NSOs.

## Primary sources (read)
- **IRS Rev. Proc. 2025-32 (tax year 2026):** exemption $90,100 single/HoH, $140,200 joint; phase-out at 50 cents per dollar above $500,000 (single/HoH) / $1,000,000 (joint); 28% above a $244,500 taxable excess; regular brackets and standard deductions.
- **IRS Instructions for Form 6251 (2025):** standard deduction not allowed for AMT (line 2a); ISO bargain element is an AMT adjustment (line 2i); AMT = tentative minimum tax minus regular tax. 2025 figures read there: exemption $88,100 / $137,000, phase-out from $626,350 / $1,252,700 at 25%, 28% above $239,100. 2025 is NOT computed (rules changed); only 2026 is.
Effective period: tax year 2026. Add a year-parameterised row when the IRS publishes the next one.

## What changed
`src/utils/calculators/optionTax.ts` (`optionExerciseTax`, `regularTax2026`) and the component: new inputs **option type (ISO / NSO)**, **filing status**, **other income**. ISO: AMTI = other income + spread; exemption with phase-out; TMT; AMT = max(0, TMT - regular tax). NSO: incremental regular tax on the spread as ordinary income. Card titles and subtitles now say which; a footnote lists what is not modelled.

## Before / after (default: 10,000 options, 2.50 strike, 14.00 FMV, spread 115,000; single, 150,000 other income)
| | Before | After |
| --- | --- | --- |
| ISO tax | 32,200 (flat 28%) | **20,740** (AMTI 265,000; exemption 90,100; TMT 45,474; regular 24,734) |
| NSO tax | 32,200 | 31,370 (regular tax 56,104 minus 24,734) |
| Net gain (ISO) | 82,800 | 94,260 |

## Tests (`tests/calculators/optionTax.test.ts`, 14, all hand-worked)
Regular tax 133,900 = 24,734; default example; no AMT when regular tax is higher; the 244,500 break point (26% exactly, then +28% per dollar); exemption unreduced at 500,000 and 90,050 at 500,100; fully phased out at 680,200 single and 1,280,400 joint; joint exemption; NSO incremental tax; invalid input.

## Not modelled / for the CPA reviewer
Preferential capital-gain rates inside AMT (Form 6251 Part III), AMT credit carry-forward and recovery, itemised-deduction add-backs, state tax, FICA on NSO spread, early-exercise 83(b) elections, ISO $100,000 limit, disqualifying dispositions. The estimate assumes all other income is ordinary and the standard deduction applies.
