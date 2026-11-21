# sba-7a-loan-calculator: upfront guaranty fee basis and tiers

**Status: CORRECTED for the verified fee schedule; residual items UNRESOLVED (listed below). Needs an SBA 7(a) lending specialist's review.**

## Authoritative sources (read in full, primary)
- **SBA Information Notice 5000-881797**, "7(a) Fees Effective October 1, 2026 for Fiscal Year 2027", published September 3, 2026, effective October 1, 2026 (SBA-hosted PDF). Tier amounts are "based on the gross loan approval amount, including the SBA-guaranteed and unguaranteed portions"; for maturities over 12 months the upfront fee is 2% of the guaranteed portion (loans of $150,000 or less), 3% of the guaranteed portion ($150,001 to $700,000), 3.5% of the guaranteed portion up to and including $1,000,000 plus 3.75% over $1,000,000 ($700,001 to $5,000,000); 0.25% of the guaranteed portion for maturities of 12 months or less.
- **SBA Information Notice 5000-872051** (FY2026; text read, states "EXPIRES: 10/1/26"): same structure, confirming that the fee basis is the guaranteed portion and that an FY2026 schedule is no longer in force.
- **sba.gov 7(a) terms and conditions**: "SBA guarantees up to 85% of loans of $150,000 or less, and up to 75% of loans above $150,000"; maximum loan $5 million.

## Defects found
| Aspect | Old tool | SBA notice |
| --- | --- | --- |
| Fee basis | percentage of the whole loan | percentage of the guaranteed portion |
| Loans of $150,000 or less | no fee | 2% of the guaranteed portion |
| $150,001 to $700,000 | 3% x loan = 15,000 on 500,000 | 3% x 75% x loan = 11,250 on 500,000 |
| Above $700,000 | 3.5% or 3.75% x whole loan | 3.5% to 3.75% of the guaranteed portion with a $1,000,000 breakpoint |
| Short maturities | not modelled | 0.25% of the guaranteed portion |

## Correction
`src/utils/calculators/sbaFees.ts` (FY2027 schedule, labelled with the notice number and validity dates). The component now shows "SBA Guaranty Fee (est.)" and its description states the schedule and that waivers are not modelled.
Tests: `tests/calculators/sbaFees.test.ts` (9): every tier and boundary worked by hand from the notice.

## UNRESOLVED (do not rely on the tool for these)
1. **Fee waivers/reductions** exist (veteran SBA Express loans; FY2027 relief for manufacturers and other categories was reported by secondary sources, not verified in the notice text read here). Not modelled.
2. **Actual guaranty percentage** is "up to" 85%/75% and set per loan; the tool assumes the maximum.
3. Working Capital Pilot / Export Working Capital loans and the 90-day combined-loan rule are not modelled.
4. Whether the fee is financed into the loan (the tool adds fee and packaging fees to the amount financed) is a lender-specific choice.
5. The schedule expires after September 30, 2027 and must be refreshed each fiscal year; the tool does not check dates.
6. The old claim about "interest rate caps" is not implemented (SBA publishes maximum variable rates by loan size: base rate plus 6.5% up to $50,000, 6.0% to $250,000, 4.5% to $350,000, 3.0% above).
