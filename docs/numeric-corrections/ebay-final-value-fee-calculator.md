# ebay-final-value-fee-calculator: current fee schedule and order fee

**Verified defect (audit finding 2):** the tool used 13.25% + a flat $0.30. eBay's selling-fees page (read 2026-11-21; the page shows no effective date) lists, for most categories, **13.6% of the total sale up to $7,500 plus 2.35% above it**, and a per-order fee of **$0.30 for orders of $10.00 or less and $0.40 above $10.00**. The fee base includes item price, handling, shipping charged and sales tax collected.

## Source
https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822 (read 2026-11-21). Undated: re-check periodically. Primary source for eBay's own fees.

## What changed
`src/utils/calculators/ebayFees.ts` holds a dated schedule (`current`) and the superseded one (`previousCalculator`, preserved for comparison). `ebayFinalValueFee(total)` returns percentage fee, order fee and total. The component uses it; all other maths is untouched.

## Before / after (default example: 85 item + 10 shipping = 95)
| | Before | After |
| --- | --- | --- |
| FVF before any discount | 12.89 | 13.32 (12.92 + 0.40) |
| With the 10% toggle on (default) | 11.60 | 11.99 |
| 10,000 order | 1,325.30 | 1,079.15 |
| $10.01 order | flat $0.30 | $0.40 |

## Unconfirmed and not modelled
- **Top Rated Plus 10% discount:** not stated on the fee page. Kept as the user's toggle (default unchanged) but labelled unconfirmed; the owner or a reviewer should decide whether to remove it.
- Sales tax is part of the fee base but the tool has no sales-tax input (enter it inside the shipping/price fields if collected).
- Category exceptions (Books/Movies/Music 15.3%, Jewelry/Watches, Handbags, Athletic Shoes, Coins, NFTs, some B2B), performance surcharges, store subscription fees, international fees.

## Tests
`tests/calculators/ebayFees.test.ts`, 9: zero/invalid, $10.00 vs $10.01, default example, $7,500 vs $7,500.01, $10,000, previous schedule reproduced.

## Update 2026-11-30: discount off by default, sales tax input
- The assumed 10% Top Rated discount was on by default although eBay's fee page does not list it. It is now **off by default** (still available as an explicit, labelled option); the default result matches the published fee schedule. Default example: fee 13.32, net profit 40.33 (42.45% of buyer payment); with the assumed discount: fee 11.99, net 41.66.
- eBay's fee base includes sales tax it collects. New input "Sales Tax Collected by eBay" (default 0) is added to the fee base only; it is not seller revenue.
- Independent browser reference: `tests/numeric/ebay-final-value-fee-calculator.mjs` (default, sales tax 10, order of 10 or less).
- Content record `ebay-final-value-fee-calculator` re-adapted to match.
