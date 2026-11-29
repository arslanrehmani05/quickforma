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

## Follow-up (same day, after owner approval)
- **Content adaptation done for 9 records** (the 8 flagged plus `payroll-tax-estimator`): HSA, bonus withholding, loan payoff, eBay, employee cost, take-home pay, SBA 7(a), side hustle, payroll. Worked-example figures were recomputed from the same engines the pages use (HSA 190,540.60 / 1,392.60; employee cost 98,142; take-home 2,379.33 per paycheck; SBA 6,751.01 a month on 516,250; payroll 4,199.17 net; eBay 41.66 net; loan payoff interest 3,894.35). Two older figures in the loan-payoff record were wrong even before the corrections (total interest 3,923.47 and the 500-a-month saving "over 1,100"; the right values are 3,894.35 and about 971). The CIS adaptation audit now reports 0 adaptation required.
- **The drift detector missed `payroll-tax-estimator`**: its record still said 2024 (including the SEO title and keywords) while the audit reported it up to date. Fixed by hand. Other records may be stale in the same way; the detector only sees files it links to an entity.
- **transfer-credit-gpa-calculator**: credits and GPA fields now use `DraftInput`; the real-typing scan shows 0 sticking inputs on it.
- Re-test after both: tsc clean, vitest 523 passed / 9 skipped / 0 failed, verify_tool_templates 511/511, Astro build 614 pages, numeric browser verification all pass, input scan clean on the four touched tools.

## Still open
- Not re-run on the merged tree: the DraftInput visual regression (DraftInput itself unchanged) and a full 511-tool typing scan after the latest edits.
- Record text for overtime, severance and PTO tools was not changed for the federal-only notes added to their pages (limitations sections not updated).
- Content records for tools with no dedicated record still use the generic template (339 tools).
