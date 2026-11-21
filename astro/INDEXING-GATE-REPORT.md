# Final indexing-gate report (Stage 70–80). The gate is NOT active.

Decision requested: confirm the launch policy below. Source data: `astro/registry/content-readiness.generated.json`
(`npx vite-node scripts/astro_content_readiness.ts`), `astro/registry/readiness.ts`, enforce build measured in Stage 40–50.

## 1. Planned policy (from the technical review)
- Generic-template pages: `noindex, follow`.
- Broken generator records: `noindex, follow` until corrected.
- Content-ready pages: indexable after metadata and SEO validation.
- Nothing is switched on until separately approved (`ASTRO_INDEX_GATE=enforce` is unset; default behaviour is "report", no page is noindex).

## 2. What the data says today
| Group | Pages | Evidence | Policy action |
| --- | --- | --- | --- |
| Tools, tier `ready` | 61 | dedicated content, average 904 words, ≥ 3 FAQs, 6 required sections, metadata in bounds | index |
| Tools, tier `ready-fix-meta` | 101 | content is ready; 100 have a meta description outside 70–160 characters, 1 has an out-of-bounds title | index after metadata validation (see section 3) |
| Tools, tier `hold-generic` | 339 | no dedicated record; generic template, average 332 words | `noindex, follow` |
| Tools, tier `hold-broken` | 10 | record exists but the adapter cannot read it (`astro/DEFECT-REPORT-generator-records.md`) | `noindex, follow` until fixed, then re-tiered |
| Games | 32 | all `ready` (structure and depth only) | index |
| Hubs, legal, home, Mind hub, Encyclopedia hub | 14 | static, unique metadata | index |
| Encyclopedia articles | 22 | unique title/description except one live duplicate (KPI vs EOQ article) | index; fix the duplicate title first |
| Encyclopedia categories | 21 | all have fewer than 3 articles (`THIN_CATEGORY_MIN`) | `noindex, follow` until ≥ 3 articles |
| Encyclopedia A–Z pages | 12 | navigational | always `noindex, follow` (already the default, independent of the gate) |

Enforce build measured earlier: exactly 349 held tool pages (339 + 10), plus 21 thin categories and 12 A–Z pages = 382 `noindex, follow` pages;
indexable pages = everything else. Held pages keep their canonical, content and internal links, so link equity still flows.

## 3. Metadata: the 101 `ready-fix-meta` pages
`astro/registry/meta-overrides.proposed.generated.json` proposes in-bounds metadata for 86 of them; 15 need manual writing. Overrides are empty
(`meta-overrides.json` = `{}`), so nothing changed. Recommended order, so that the cutover changes only one thing at a time: cut over with the current metadata, then
review and apply the 86 proposals in a separate release. Until then these 101 pages are indexable with their current (short) descriptions.
Alternative if the lead wants them validated first: treat `ready-fix-meta` as held until overrides are applied (adds 101 to the `noindex` count, 483 total).

## 4. Risks and what the policy does not fix
1. **Accuracy, not structure.** `ready` means structure and depth. The records are LLM-generated, status `ready_for_editorial_review`; worked examples and formulas
   have not been numerically verified. Indexing them exposes any error. Recommended before indexing: numeric verification of the 61 `ready` + 101 `ready-fix-meta` tools (or a sample plus a stated review plan).
2. **Quantity vs quality.** The technical review prefers fewer excellent pages. This policy indexes about 160 tools + 32 games + hubs + 22 articles; the 339 generic pages
   stay out until they get real content.
3. **Reversibility.** `noindex` is removed by a rebuild; pages already deindexed take weeks to return. Do not toggle the gate casually after launch.
4. **Gate scope.** Only tool pages and Encyclopedia categories use the gate. Games and hubs are always indexable.

## 5. Activation (when approved)
Set `ASTRO_INDEX_GATE=enforce` in the new project's environment, rebuild, verify the count with
`grep -l 'name="robots" content="noindex' dist-astro -r | wc -l` (expect 382, or 483 under the alternative) and re-run `tests/astro/readiness.test.ts`.

## 6. Final report after the Stage 80–90 review (policy retained, gate still NOT active)
| Group | Pages | Policy | Gate condition to leave `noindex` / become indexable | Evidence file |
| --- | --- | --- | --- | --- |
| Structurally ready tools | 61 | indexable **only after accuracy verification** | `status: verified` in the numeric-verification register (tier A1 first, 25 tools across the 162 candidates) | `NUMERIC-VERIFICATION-PLAN.md` |
| Ready content, metadata out of bounds | 101 | indexable after metadata review **and** accuracy verification | 57 of the 86 proposals have no automated flag; 29 flagged (28 large title changes, 2 claim wording, 1 stale year, overlapping); 15 need written metadata (drafts provided, bounds-checked) | `METADATA-REVIEW.md` |
| Generic-template tools | 339 | `noindex, follow` | real dedicated content | readiness JSON |
| Broken generator records | 10 | `noindex, follow` until corrected | records fixed, then re-tiered | `DEFECT-REPORT-generator-records.md` |
| Games, hubs, legal, home, Mind hub, Encyclopedia hub | 46 | indexable | none (structural) | |
| Encyclopedia articles | 22 | indexable | fix the KPI/EOQ duplicate title | |
| Encyclopedia categories (21) and A–Z pages (12) | 33 | `noindex, follow` | categories with 3 or more articles | |

Two decisions are required, because the gate as built has no "pending accuracy" state: `ready` tools are indexable when the gate is enforced.
1. **Launch set**: either (a) "verified only" (the gate gets a verified allow-list and every unverified tool is `noindex` at launch; today that is 0 of the 162, so the launch index would hold the 32 games, hubs, Encyclopedia and verified tools as waves complete), or (b) "ready, with disclosures" (61 + 101 indexable at launch with visible estimate-only disclaimers, accepting the accuracy risk). Recommendation: (a) for tier A1 and A2 (50 tools), (b) for the rest, which is the smallest change that keeps the high-harm tools out.
2. **Metadata**: apply the 57 unflagged overrides after cutover (never in the same release), decide the brand-suffix rule once (it would push 34 of 86 titles over 70 characters).
Implementation note (not done): extend `robotsFor` in `astro/registry/readiness.ts` to read `astro/registry/numeric-verification.json`; test the gate counts with `tests/astro/readiness.test.ts`.

## 7. Update after numeric verification (Stage 90–100): "ready" did not mean "works"
- **19 of the 61 structurally ready tools do not accept typed input** (`INPUT-DEFECT-REPORT.md`), and 131 of the 339 generic tools are affected too. Indexing a broken calculator is worse than not indexing it.
- Of the 25 highest-stakes tools: 0 verified, 6 with wrong or out-of-date numbers (take-home pay, payroll estimator, loan payoff at 0%, GPA scale converter, SBA fees, employer cost), 8 unusable, 2 partial, 9 pending reviewer sign-off (`NUMERIC-VERIFICATION-REPORT.md`).
- Revised gate conditions for any tool to be indexable: (1) readiness tier ready, (2) a typed value sticks (`scan_input_sticks.mjs`), (3) numeric register status `verified` with a named reviewer in `signedOffBy`, (4) metadata reviewed. Today the number of tools meeting all four is **0**, so under a strict reading the launch index would hold the 32 games, hubs, Encyclopedia and the tools verified in later waves.

## 8. Update after the fix branches (still NOT active; nothing shipped)
Counts are unchanged until the fixes are merged and deployed. With the prepared hotfix the 19 "ready" tools broken by the event bug would accept input, but **7 "ready" tools still have the bound-on-keystroke defect** (cross-border-currency-conversion-fee, warehouse-storage-cbm-calculator, supplier-volume-discount-break-even, real-estate-debt-yield-calculator, severance-pay-calculator, annual-bonus-tax-withholding-calculator, hsa-triple-tax-advantage-calculator). Gate condition (2) therefore reads: typed values stick AND an in-range value is typeable (`verify_typing_inrange.mjs` reports the tool clean). Gate condition (3) (named reviewer sign-off) remains unmet for all 25 high-stakes tools.
