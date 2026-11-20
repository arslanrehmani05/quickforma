# Defect report: 10 generator content records that the content adapter cannot read

Owner: content workflow (the records and the engine were NOT modified by the migration). Found in Stage 10-20, pinned by `tests/astro/seoDataAll.test.ts`.

## Impact
The Content Intelligence adapter (`src/types/content/index.ts:152` and `:181`) throws `Cannot read properties of undefined (reading 'map')` for these tools.
* Astro build: degrades to the generic template for these 10 pages (no crash). They are classified `hold-broken` by the readiness gate.
* Legacy app: the same records crash the page when it renders their SEO section.
* SEO: 10 tools have no dedicated worked example, steps or FAQs even though a record exists.

## Affected records (`content/tools/generator/<id>.json`)
invoice-generator, receipt-generator, bill-of-sale-generator, freelance-contract-generator, meeting-minutes-generator,
rent-receipt-generator, promissory-note-generator, bill-of-lading-generator, lorem-ipsum-generator, purchase-order-generator.
The other 23 generator records are valid.

## Exact schema delta (type: `src/types/content/generator.ts`)
| Field | Valid records (23) | These 10 records |
| --- | --- | --- |
| `content.sampleDocument.keyIncludedSections: string[]` | present | **missing**; they have `sectionsOrClauses` instead |
| `content.sampleDocument.scenarioDescription: string` | present | **missing** |
| `content.sampleDocument.metadata` | not in the type | extra field |
| `content.complianceNotice.limitations: string[]` | present | **missing** |
| `content.complianceNotice.jurisdictionGuidance` | present | 7 of 10 use `jurisdictionNotes` instead; invoice, receipt, purchase-order have neither |
| `content.complianceNotice.requiresLegalProfessionalReview` | not in the type | extra field |

## Suggested fix (content owner decides; migration stays out of it)
Either (a) regenerate the 10 records with the current generator prompt/schema, or (b) map `sectionsOrClauses` -> `keyIncludedSections`,
`jurisdictionNotes` -> `jurisdictionGuidance`, and write real `scenarioDescription` and `limitations` (these two have no source field
and must be written, not invented by a script). Do not hand-edit values without review: records are LLM-generated and unverified.

## Acceptance check
1. `npx vitest run tests/astro/seoDataAll.test.ts`: the test pins the known list; once fixed, empty `KNOWN_ADAPTER_FAILURES` and it must pass with zero failures.
2. `npx vite-node scripts/astro_content_readiness.ts` should reclassify them from `hold-broken` to `ready` or `ready-fix-meta`.
3. Build log has no `[seo] content record for "..." is incompatible` lines.

## Per-record detail (for the content owner)
| Record | `sectionsOrClauses` items (-> `keyIncludedSections`) | `jurisdictionNotes` present (-> `jurisdictionGuidance`) | `requiresLegalProfessionalReview` | Must be WRITTEN (no source field) |
| --- | --- | --- | --- | --- |
| invoice-generator | 2 | no | false | scenarioDescription, limitations, (optional) jurisdictionGuidance |
| receipt-generator | 1 | no | false | scenarioDescription, limitations, (optional) jurisdictionGuidance |
| bill-of-sale-generator | 4 | yes | false | scenarioDescription, limitations |
| freelance-contract-generator | 4 | yes | false | scenarioDescription, limitations |
| meeting-minutes-generator | 4 | yes | false | scenarioDescription, limitations |
| rent-receipt-generator | 3 | yes | false | scenarioDescription, limitations |
| promissory-note-generator | 4 | yes | false | scenarioDescription, limitations |
| bill-of-lading-generator | 4 | yes | false | scenarioDescription, limitations |
| lorem-ipsum-generator | 3 | yes | false | scenarioDescription, limitations |
| purchase-order-generator | 1 | no | false | scenarioDescription, limitations, (optional) jurisdictionGuidance |

The 23 valid generator records are the reference: `certificate-of-completion-generator.json` shows the exact shape. Counts above were read from `content/tools/generator/*.json` (read-only).
