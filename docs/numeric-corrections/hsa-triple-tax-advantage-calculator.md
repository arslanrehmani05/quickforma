# hsa-triple-tax-advantage-calculator: 2026 limits, coverage type, catch-up, FICA only for payroll

**Verified defect (audit finding 5):** default $4,150 and a hard cap of $8,300 (the 2024 self-only and family limits). 2026 limits are **$4,400 self-only and $8,750 family** (IRS Rev. Proc. 2025-19 section 2.01(1), read in full); the $1,000 age-55 catch-up is statutory (IRC 223(b)(3)). The tool also added 7.65% FICA savings to every contribution, but FICA is saved only when contributed through payroll (cafeteria plan).

## Changed
Default 4,400; new inputs: coverage (self/family), age 55+, contributed through payroll (default yes, so the default result is unchanged apart from the limit). The projection uses the smaller of the entered amount and the limit, with a visible notice. Code: src/utils/calculators/hsa.ts (year table; 2024 preserved). Tests: tests/calculators/hsa.test.ts (6).

## Before / after (default)
Annual tax saved: 4,150 x 31.65% = 1,313 before; 4,400 x 31.65% = 1,393 after (payroll). A 9,000 entry on self-only: accepted before (cap 8,300 only), now limited to 4,400.

## Not modelled
Last-month rule, partial-year eligibility, employer contributions counting toward the limit, spouse catch-up, Medicare enrolment, state tax treatment (CA and NJ do not exempt HSAs).
