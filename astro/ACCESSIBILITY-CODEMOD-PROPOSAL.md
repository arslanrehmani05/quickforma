# Legacy accessibility fixes: proposal, kept separate from the migration (Stage 80–90)

Per the technical review this work is NOT part of the migration branch and nothing here was run. It touches `src/components/**`, which the migration deliberately leaves unchanged.
Evidence and measurements: `astro/ACCESSIBILITY-REPORT.md` (`node scripts/dev/browser/scan_a11y_tools.mjs` over all 511 tools).

## 1. Corrected root cause (new in this stage)
The shared `src/components/ui/InputField.tsx` is already correct: it renders `<label htmlFor={id}>` and `<input id={id}>`. The 208 affected tools come from **raw `<label>` elements
written directly in tool components**: 476 of them have no `htmlFor` (only 4 have it), spread over 191 component files (122 of those files also use `InputField`, 69 use raw labels only).
So the fix is concentrated in those files, not in a shared component, and a "fix InputField" change would not help.
Side finding: `InputField` derives its id from the label text (`input-visitors-(a)`), so two fields with the same label on one page get the same id (duplicate id, wrong association). `useId()` fixes that and is a 3-line change.

## 2. Proposed fixes
| Defect | Scale | Fix | Risk | Verification |
| --- | --- | --- | --- | --- |
| Label not associated with its control | 476 labels, 191 files, 208 tools affected (818 controls) | codemod with a TypeScript AST tool installed **outside the repo** (like axe in this stage): for each `<label>` immediately followed by a form control in the same parent, add `htmlFor`/`id` generated with `React.useId()`; wrap-in-label or `aria-label` where the control is not adjacent. Ambiguous cases are listed for manual edit, not guessed | low: attributes only, no layout or logic change | `scan_a11y_tools.mjs` unlabeled 208 → 0; `tests/astro/ssrSmoke.test.ts`; `smoke_actions.mjs` shows 0 behaviour differences |
| Duplicate ids from `InputField` | not measured; likely a handful | `useId()` instead of label-derived id | very low | axe `duplicate-id` rules on a sample |
| Buttons without a name | 31 tools | add `aria-label` from the nearest tooltip/title/icon name; list for manual naming where none exists | low | scan: unnamed buttons 31 → 0 |
| Mobile overflow at 390 px | 20 tools (list in the report) | `overflow-x-auto` / `min-w-0` on the wide child, edited by hand per tool | low, visual | scan overflow 20 → 0 and a screenshot per tool |
| Low contrast `text-slate-400` on white | 178 files use the class; tools 7–17 nodes per page | context-aware replacement with `text-slate-500` (dark backgrounds excluded), then axe | low-medium: colour changes are visible | axe `color-contrast` violations → 0 on the 22 sampled pages and a wider sample |
| `heading-order` in legal copy; `empty-heading`; `scrollable-region-focusable` | 1 file, 1 tool, 1 tool | manual edits | very low | axe |

## 3. Working rules
- Separate branch and separate release **after** cutover; never mixed with migration commits.
- Effort estimate (not measured): tooling 0.5–1 day, review of the diff 1–2 days, manual leftovers 0.5 day. The diff will be large but mechanical.
- Acceptance: scan counts reach zero or the remaining items are listed with reasons; interaction parity unchanged; zero new TypeScript errors; visual spot check of 30 tools on desktop and mobile.
- Not covered even afterwards: screen-reader behaviour, 200% zoom reflow, reduced motion, game gameplay screens, Studio. These need a human pass.
