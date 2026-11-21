# annual-bonus-tax-withholding-calculator: Social Security cap, 37% over $1M, Additional Medicare

**Verified defect (audit finding 6):** 6.2% Social Security was charged on every bonus and 22% on any amount. IRS Publication 15 (2026) (read): supplemental wages are withheld at 22%, and at **37% for supplemental wages above $1 million in the calendar year**; Social Security stops at the **$184,500** wage base; employers withhold Additional Medicare Tax 0.9% above $200,000 of wages (Form 8959 instructions, read earlier).

## Changed
src/utils/calculators/bonusWithholding.ts. New inputs: wages already paid this year, bonuses already paid this year (both default 0, so the default example is unchanged: 15,000 bonus = 5,347.50 withheld). Tests: tests/calculators/bonusWithholding.test.ts (10): wage-base cap (partial, at, above), 37% only on the excess over 1,000,000, exactly 1,000,000, Additional Medicare partial and full.

## Before / after
Bonus 15,000 with 180,000 already paid: Social Security 930 before, 279 after. Bonus 200,000 with 900,000 earlier bonuses: federal 44,000 before, 59,000 after (100,000 x 22% + 100,000 x 37%).

## Not modelled
Aggregate withholding method, W-4 effects, state rules beyond the entered flat rate, pre-tax deductions; withholding is not the final tax owed. The content record text (cites 168,600) is on the migration branch and is NOT changed here (content ownership).
