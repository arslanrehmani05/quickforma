# Accessibility remediation report (Stage 70–80)

Tools: axe-core 4.10.2 installed **locally outside the repository** (not a project dependency) and injected from disk; structural checks; a real-keyboard pass
(25 Tab presses through Chrome's input pipeline); mobile emulation 390×844. Reproduce: `AXE_PATH=<local axe.min.js> AUDIT_PAGES=/,/business node scripts/dev/browser/audit_pages.mjs out.json`
and `node scripts/dev/browser/scan_a11y_tools.mjs out.json` (all 511 tools). Rules: WCAG 2.0/2.1 A and AA plus best-practice, including colour contrast.

## 1. Fixed in this stage (Astro-owned code: shell, hubs, cards, Encyclopedia, Mind hub)
| Finding (axe rule) | Where | Fix | Result |
| --- | --- | --- | --- |
| `color-contrast` serious, `text-slate-400` on white = 2.56:1 (needs 4.5:1) | tool cards (332 nodes on `/business`), hub/home counts, Mind cards, Encyclopedia pages, breadcrumbs separators, footer | `text-slate-400` → `text-slate-500` (4.76:1) in `astro/components`, `astro/pages`, `astro/layouts` | 0 violations on `/`, hubs, `/mind`, `/encyclopedia`, article, `/terms` |
| `link-name` serious, header search link has no accessible name on phones (label text hidden below 640 px) | `SiteHeader.astro` | `aria-label="Search all tools"` | gone on every page |
| heading skip h1 → h4 | footer headings on every page | `h4` → `h2` (earlier in this migration) | gone |
| tap targets under 24 px | breadcrumb links | `min-h-[24px] min-w-[24px]` (earlier) | gone |
After the fixes axe reports **zero violations** on: `/`, `/business`, `/mind`, `/encyclopedia`, an Encyclopedia article, `/terms`. Keyboard: 9–25 distinct focus stops per page (9 on invoice-generator, 19–25 elsewhere), a visible focus indicator on every stop, no keyboard traps, on all 22 sampled pages.

## 2. Remaining: legacy components that are frozen in this migration (`src/components/**`)
Measured over all 511 tool pages (Astro build, mobile):
| Defect | Scale | Root cause found | Suggested fix |
| --- | --- | --- | --- |
| Form control without an accessible label (`label`, `select-name`; critical) | **208 of 511 tools, 818 controls** | tool components render 476 `<label>` elements without `htmlFor` (only 4 use it), so the visible label is not associated with its input | a codemod that adds `id`/`htmlFor` pairs (or wraps the input in the label), verified by `scan_a11y_tools.mjs` going from 208 to 0 |
| Button without a name (`button-name`; critical) | 31 tools | icon-only buttons | add `aria-label` |
| Horizontal overflow on a 390 px screen | 20 tools: invoice-generator, base64-encoder-decoder, url-encoder-decoder, jwt-decoder, utm-builder, citation-formatter, regex-tester, xml-json-converter, yaml-json-converter, unix-timestamp-converter, markdown-to-html-converter, chmod-calculator, robots-txt-generator, text-cleaner-sanitizer, camel-snake-kebab-converter, hmac-generator, css-minifier-unminifier, dns-lookup-tool, svg-path-formatter, sitemap-xml-builder | fixed-width code/preformatted blocks and wide tables | `min-w-0`, `overflow-x-auto` on the wide child |
| `color-contrast` serious inside tool and game components | 7–17 nodes per page (e.g. 10 px `text-slate-400` helper text); `text-slate-400` appears in 178 `src` files | same class as section 1 | same one-class replacement, by codemod |
| `heading-order` moderate | `src/components/legal/AboutUs.tsx` (h1 → h3) on `/about`, `/privacy` | heading levels in legal copy | adjust levels |
| `empty-heading` minor | dual-n-back (4) | decorative headings | remove or fill |
| `scrollable-region-focusable` serious | json-formatter-validator | scrollable output without tabindex | `tabIndex={0}` on the region |
None of these were introduced by the migration: the legacy SPA renders the same components. The migration only makes them measurable, and the Astro shell around them is clean.

## 3. Recommendation
- Do **not** block cutover on the legacy-component items: they are unchanged from today's production behaviour.
- Schedule one codemod project after cutover (labels, button names, the contrast class, overflow wrappers). It is mechanical, testable with the scan above and with
  `tests/astro/ssrSmoke.test.ts` for no content change. It touches `src/components/**`, so it needs its own approval and review.
- Priority order by user impact: unlabeled controls (screen-reader users cannot tell what to type), then contrast, then overflow, then the rest.

## 4. Not tested (be explicit)
Screen-reader behaviour (NVDA/VoiceOver), 200% zoom and 320 px reflow, reduced-motion, dark mode, contrast in hover/focus/error states, the interior states of the 32 games
(gameplay screens after "Start"), Studio (third-party Sanity UI), PDF/print output. Automated tools find roughly a third of WCAG issues; this is evidence, not certification.
