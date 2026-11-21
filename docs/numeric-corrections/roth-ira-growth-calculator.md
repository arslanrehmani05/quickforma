# roth-ira-growth-calculator: 2026 limits, catch-up and income eligibility

**Verified defect (audit finding 3):** the default contribution was the 2024 limit ($7,000, "2024 IRS limit") and the input had a hard cap of **$8,000** (the 2024 limit with catch-up). For 2026 the limit is **$7,500** and **$8,600** with the age-50 catch-up, so the tool rejected valid contributions of $8,001 to $8,600 and showed an outdated default. It also ignored the income phase-out, age and compensation, so it let a high earner project contributions the IRS does not allow.

## Primary sources (read in this stage)
- **IRS news release IR-2025-111 / Notice 2025-67 (2026):** IRA limit **$7,500**; catch-up (age 50+) **$1,100**; Roth phase-out MAGI **$153,000 to $168,000** (single, head of household) and **$242,000 to $252,000** (married filing jointly).
- **IRS Publication 590-A (2025):** 2025 limit $7,000 ($8,000 at 50+); phase-out $150,000 to $165,000 (single/HoH) and $236,000 to $246,000 (joint); married filing separately while living with the spouse: reduction from $0, nothing allowed at $10,000 or more.
- **Publication 590-A Worksheet 2-2 "Determining Your Reduced Roth IRA Contribution Limit"** (lines 1 to 11): fraction = (MAGI minus start) / range (range $10,000 joint or separate-living-together, $15,000 otherwise, capped at 1.000, rounded to at least three decimals); line 6 = the lesser of the limit or taxable compensation; reduced = line 6 minus line 5 x line 6, **rounded up to the next $10, and if less than $200 then $200**; line 10 = line 6 minus contributions to other IRAs; limit = the lesser of line 8 and line 10.
Effective period: tax year 2026 (current); 2025 preserved. Later years: add a row to `ROTH_YEAR_PARAMS` when the IRS publishes the figures.

## What changed
`src/utils/calculators/rothIra.ts` (`rothContributionLimit`) and the component:
- default contribution 7,500 (2026); the 8,000 hard cap removed;
- new optional inputs: **filing status**, **modified AGI**, **taxable compensation**, **age 50 or older (catch-up)**; leaving MAGI and compensation at 0 means "no income reduction / no compensation limit", so the default projection is unchanged apart from the limit;
- the projection uses the **smaller of what you enter and what the IRS allows**, and a visible notice (`role="status"`) says so ("Your 2026 Roth IRA limit is $3,750 (reduced because of your income). The projection uses $3,750.");
- the growth maths (future value of the balance and of the annual contributions) is untouched.

## Before / after
| Case | Before | After |
| --- | --- | --- |
| Default annual contribution | 7,000 | 7,500 |
| Age 50+, enter 8,600 | clamped to 8,000 | 8,600 allowed |
| Single, MAGI 160,500, enter 7,500 | 7,500 projected | limit 3,750 (Worksheet 2-2: fraction 0.5), projection uses 3,750 |
| Single, MAGI 168,000 or more | 7,500 projected | limit 0 (no direct Roth contribution) |
| Joint, MAGI 247,000 | 7,500 projected | 3,750 |
| 5,000 of taxable compensation | 7,500 projected | 5,000 |

## Tests (`tests/calculators/rothIra.test.ts`, 22; every expectation worked by hand from the worksheet)
2026 parameters, catch-up (8,600), the start boundary (not reduced at exactly 153,000), fractions 0.5 / 0.8, rounding up to $10 (155,001 -> 6,500), exact multiples, the $200 minimum (167,900 and 167,999), the top of the range (168,000 -> 0), catch-up scaled by the phase-out, joint and separate-living-together ranges, compensation, other IRAs (lines 9-11), 2025 preserved, invalid input.

## Not modelled / for the CPA reviewer
Computing Roth MAGI itself (Worksheet 2-1), conversions and recharacterisations, spousal IRAs, the saver's credit, and the dollar limits of future years (the projection holds the contribution constant). Eligibility is directional guidance, not tax advice.
