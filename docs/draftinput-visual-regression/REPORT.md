# DraftInput visual, accessibility and keyboard regression evidence

Branch `hotfix/input-onvaluechange` (local, unpushed). Compared in a real Chrome (CDP, no dependencies), production build of `86c831d` (baseline) against a build of the hotfix branch, at **desktop 1280x900** and **mobile 390x844 with touch emulation**, for the six tools converted from raw `<input>` to `DraftInput`.
Script: `scripts/dev/browser/visual_regression_draftinput.mjs`. Raw data: `results.json`. Screenshots: `screenshots/` (`<tool>-<viewport>-baseline-1-rest`, `-hotfix-1-rest`, `-hotfix-2-focused-typed`, `-hotfix-3-after-blur`).

## Result: 144 of 144 checks pass (12 tool/viewport pairs x 12 checks). One real defect was found and fixed during this run (see "Defect found").

| Requirement from the technical lead | How it was checked | Result |
| --- | --- | --- |
| Desktop and mobile layouts retained | At rest every input has the same position and size (within 0.6 px), the same computed style and class names, the same tool-container size; **lossless screenshots are pixel-identical (sha256) in all 12 pairs** | pass |
| Validation notices do not break spacing or mobile layout | With a notice showing: no horizontal overflow, notice inside the viewport, overlaps no input, other inputs move only **downwards** (by the notice height, 20 px = 16 px line + 4 px margin) and never sideways | pass |
| Screen-reader announcements | Chrome accessibility tree: the notice is a `status` live region (`polite`, `atomic`); the input is `aria-invalid` and `aria-describedby` points at the notice text; input roles and accessible names are identical to baseline | pass for the programmatic evidence; **real screen-reader speech was not tested** (see limits) |
| Keyboard navigation | Tab and Shift+Tab focus sequence through the whole tool identical to baseline; the notice is not focusable; the focus ring (outline, box-shadow, border colour) of the input equals baseline; Tab away resolves the draft | pass |
| Styling and behaviour consistent | computed-style identity (above); typed value kept while focused and replaced by the tool's own value after Tab, with the reason shown, exactly as in the unit and scenario tests | pass |

## Per-check matrix
| Tool | Viewport | Draft inputs | R1 layout | R1 style+class | R1 pixels | R2 no overflow | R3 notice | R4 names | R4 live | R4 invalid+described | R5 Tab | R5 Shift+Tab | R5 focus ring | R5 not focusable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| z-score-calculator | desktop | 3/3 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| z-score-calculator | mobile | 3/3 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| moles-molarity-calculator | desktop | 3/3 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| moles-molarity-calculator | mobile | 3/3 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| stoichiometry-percent-yield-calculator | desktop | 2/2 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| stoichiometry-percent-yield-calculator | mobile | 2/2 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| confidence-interval-calculator | desktop | 3/3 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| confidence-interval-calculator | mobile | 3/3 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| work-energy-power-calculator | desktop | 4/4 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| work-energy-power-calculator | mobile | 4/4 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| hypothesis-test-calculator | desktop | 4/4 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| hypothesis-test-calculator | mobile | 4/4 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |

## What the notice looked like (the field exercised in each tool)
In all six tools the tool's own handler adjusts an emptied field to its minimum, so that is the case exercised. While focused the field is empty (what the visitor typed); after Tab it shows the tool's value and the notice says why. In the baseline the same keystrokes also end at the tool's value but with **no explanation**; that silent change is what the notice fixes.

| Tool | Viewport | Field exercised | Typed (while focused) | Shown after Tab | Notice | Notice height | Largest downward shift of other inputs | Baseline after Tab |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| z-score-calculator | desktop | input 2 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 0 px | 1 (no notice: True) |
| z-score-calculator | mobile | input 2 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 0 px | 1 (no notice: True) |
| moles-molarity-calculator | desktop | input 1 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 0 px | 1 (no notice: True) |
| moles-molarity-calculator | mobile | input 1 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 20 px | 1 (no notice: True) |
| stoichiometry-percent-yield-calculator | desktop | input 1 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 0 px | 1 (no notice: True) |
| stoichiometry-percent-yield-calculator | mobile | input 1 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 0 px | 1 (no notice: True) |
| confidence-interval-calculator | desktop | input 1 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 20 px | 1 (no notice: True) |
| confidence-interval-calculator | mobile | input 1 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 20 px | 1 (no notice: True) |
| work-energy-power-calculator | desktop | input 3 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 0 px | 1 (no notice: True) |
| work-energy-power-calculator | mobile | input 3 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 0 px | 1 (no notice: True) |
| hypothesis-test-calculator | desktop | input 2 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 0 px | 1 (no notice: True) |
| hypothesis-test-calculator | mobile | input 2 (cleared the field) | '' | 1 | Enter a value. Using 1. | 16 px | 20 px | 1 (no notice: True) |

## Defect found by this run and fixed (commit follows this document)
`DraftInput` only linked its notice to the input (`aria-describedby`) when the tool gave the raw input an `id`. None of the six tools do, so the notice was announced as a live region but not associated with its field (R4 failed in 12 of 12 pairs on the first run). `DraftInput` now falls back to a generated `useId()` id. Re-run: 12 of 12 pass. Tests 142/142, `tsc` clean.

## Limits (stated, not hidden)
- **No real screen reader was run** (VoiceOver, NVDA, JAWS). The evidence is the accessibility tree. The notice is added to the page when needed (role `status`); live regions that are inserted with their text are announced by most but not all screen-reader and browser pairs. The safer pattern (an always-present empty live region) would add an element to every input at rest and could change grid layouts, so it was **not** applied; a manual VoiceOver and NVDA pass is recommended before shipping.
- One adjusting field per tool was exercised for the notice. Behaviour of all 233 inputs is covered by the separate scenario run (`INPUT-DEFECT-FIX-REPORT.md`); this run is about layout, accessibility and keyboard.
- The two builds are the legacy SPA (the only place the hotfix exists); the Astro islands render the same components and were not re-measured here.
- Side observation, not changed (identical in production): some labels show unrendered LaTeX, for example "Standard Deviation ($s$ or $\sigma$)" and "Margin of Error ($\pm E$)" in the confidence-interval tool.
- The nine tools that still use raw number inputs without `DraftInput` were deliberately not touched (no defect found).
