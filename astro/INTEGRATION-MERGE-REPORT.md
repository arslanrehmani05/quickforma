# Integration merge report (2026-11-29)

Local branch `integration/astro-merged` (worktree `quickforma-integration`), cut from `astro-migration` (dc6fb1a). Nothing pushed. `astro-migration`, `hotfix/input-onvaluechange`, `fix/numeric-corrections` and `main` are unchanged.

## What was merged
1. `hotfix/input-onvaluechange` (`7cfa4b2`). It was cut from production `main` (86c831d), so it also carries two production commits that `astro-migration` never had (d666148, 86c831d: the "pilot content" system, 8 pilot tools and pilot games). Conflicts: `ToolSeoWrapper.tsx` and `MindPage.tsx` (kept both content systems; a pilot record takes precedence, every other tool or game uses the generated content), `scan_input_sticks.mjs` (reads `tool-ids.json` when present, else the registry), `LEARNING-LOG.md` (kept both sides).
2. `fix/numeric-corrections` (`e682a0c`). Conflicts: Roth and HSA contribution inputs (kept the uncapped value with the limit hint, on `onValueChange`). Six clamped inputs the numeric branch added were converted to `onValueChange`.
3. Regenerated `astro/registry/content-readiness.generated.json` and `meta-overrides.proposed.generated.json` (generated files; two tools moved from ready-fix-meta to ready because of production's content).
4. Test reference fix: the HSA numeric case still expected the old 4,150 default.

## Results
| Check | Result |
| --- | --- |
| `tsc --noEmit` | clean |
| `verify_tool_templates.py` | 511 / 511 |
| `astro build` | 614 pages, exit 0 |
| `vitest run` | 522 passed, 9 skipped, **1 failed** (below) |
| `verify_numeric` (26 tool case files, real browser) | all pass |
| `scan_input_sticks` (511 tools, real typing) | 510 pass, **1 fails** (below); 46 tools have no inputs |

## Open items
- **Failing test: CIS adaptation audit.** 8 tools were modified by the numeric corrections, so their content records now carry an out-of-date source fingerprint and old figures: loan-payoff, ebay-final-value-fee, employee-cost-to-employer, take-home-pay-paycheck, sba-7a-loan, annual-bonus-tax-withholding, hsa-triple-tax-advantage, side-hustle-tax. The test is right to fail. The content records were not touched (standing restriction); they need the adaptation pass, which also removes the stale 2024 figures.
- **transfer-credit-gpa-calculator: a decimal point cannot be typed** (typing 3.4 gives 4). The file is identical on all three branches and on production, so this is pre-existing and not caused by the merge. Not fixed.
- Not re-run on the merged tree: the DraftInput visual regression (DraftInput itself is unchanged since it was proven) and the Git-based Vercel build (needs a push).
