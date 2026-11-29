# Product defects: descriptions that promise what the tools do not do

| Tool | Claim in the catalog / metadata | What the tool does | Fix type chosen now | Further option |
| --- | --- | --- | --- | --- |
| salary-hourly-converter | description: "hourly, daily, weekly, and monthly rates"; metaDescription: "hourly, weekly, and monthly" | shows ONLY the hourly rate (annual / 2,080) or the annual salary (hourly x 2,080) | **Content correction** (done): both texts now say hourly <-> annual, based on 2,080 hours a year | Functional enhancement (optional, small): add daily, weekly and monthly outputs and an hours-per-week input; then the original wording becomes true |
| debt-snowball-avalanche-calculator | description and metaDescription: "Compares Debt Snowball (lowest balance first) vs Debt Avalanche (highest interest first) payoff schedules" | models ONE combined balance at an average APR with one minimum and one extra payment; there are no separate debts and no ordering | **Content correction** (done): describes extra-payment payoff time and interest saved on combined debt | **Functional change required** to deliver the promise (see below) |

## Why the debt tool needs a functional change, not only wording
The URL slug, the `keywords` entry ("debt snowball avalanche calculator") and the tool's SEO intent target people who want to compare snowball and avalanche, which needs a list of debts. The honest page is not what that search expects. Options: (a) build it (recommended), (b) keep the current tool under a truthful name and slug with a redirect, (c) leave the mismatch (not recommended).
Specification for (a): an editable list of debts (balance, APR, minimum payment), one monthly budget; snowball pays extra to the lowest balance first, avalanche to the highest APR first; roll freed minimums forward; output months, total interest and payoff order for both strategies and the difference. Reference tests by independent month-by-month simulation (the existing `payoffSim` helper in `tests/numeric/_ref.mjs` generalises), boundary cases: equal APRs, one debt, budget below total minimums, zero APR debts.
The `keywords` line was NOT changed here (it is SEO strategy); the owner should decide with the functional work.

## Verification
Catalog tests pass (15). The corrected descriptions are within the 70 to 160 character bounds (111 and 137). Records in the migration branch (`content/tools/...`) were not edited; if a record repeats the old claim it is for the content owner to regenerate.
