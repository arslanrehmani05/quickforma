# car-loan-payment-calculator: negative trade-in equity was dropped

**Verified defect (definitional, found in the lending review):** trade-in equity was floored at zero, so when the amount owed on the trade-in exceeds its value the shortfall (negative equity) was ignored. Negative equity is normally rolled into the new loan, so the amount financed, the payment and the interest were understated.

## Changed
src/utils/calculators/autoLoan.ts: amount financed = price + sales tax - down payment - (trade-in value - amount owed), where the equity term may be negative. Payment maths (standard annuity) unchanged. Tests: tests/calculators/autoLoan.test.ts (5): default example 29,015, negative equity +3,000, zero equity, floor at zero, invalid input.

## Before / after
Trade-in value 1,000, owed 4,000 (default other inputs): financed 32,210.00 before vs 35,210.00 after (sales tax 2,210 in both); the monthly payment rises accordingly. Default example (equity +3,000) is unchanged at 29,015.

## Not modelled
Sales tax credit for trade-ins differs by state (some states, for example California, tax the full price); fees, rebates, GAP and add-ons; lender-specific rate and term limits. No external source needed: this is the definition of the amount financed; the tax rule is flagged for the reviewer.
