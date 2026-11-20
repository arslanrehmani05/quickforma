# SEO architecture of the Astro site

Decisions implemented in Stage 30-40. Everything here is measured by tests in `tests/astro/`.
"Default" means the behaviour with no environment variables set.

## 1. Every page ships its SEO in the initial HTML
Title, meta description, self-referencing absolute canonical, Open Graph and Twitter tags, one `<h1>` and JSON-LD are generated at
build time (`astro/layouts/BaseLayout.astro`). Nothing is injected by client-side JavaScript. `tests/astro/builtSite.test.ts`
checks all 556 indexable pages: unique title and description, exactly one canonical, exactly one `<h1>`, valid JSON-LD
(`<` is escaped as `<` so data can never close the script element).

## 2. URLs
Existing public URLs are preserved with no trailing slash. New: `/mind/<game>` (canonical for all 32 games, decided with the owner).
Legacy aliases (`/developer`, bare `/<tool-id>`, `/mind?game=<id>`, the two leaked `/tools/<hub>` URLs, `/blog`...) are listed in
`astro/registry/redirect-map.generated.json` (547 entries). They are NOT applied yet: they become real 301s in the host configuration
at cutover. Unknown URLs return a real 404 (`astro/pages/404.astro`, `noindex`); the legacy SPA returned the homepage (soft 404).

## 3. Content-readiness gate (decision pending)
`scripts/astro_content_readiness.ts` classifies every tool and game from measurable facts and writes
`astro/registry/content-readiness.generated.json`.

| Tier | Meaning | Count (tools) |
| --- | --- | --- |
| ready | dedicated content, adapter-compatible, 6 required sections, >= 3 FAQs, >= 400 words, metadata in bounds | 61 |
| ready-fix-meta | content ready, catalog title/description out of bounds (101 pages; 86 have an in-bounds proposal in `meta-overrides.proposed.generated.json`) | 101 |
| hold-generic | no dedicated content: the generic template is shown | 339 |
| hold-broken | a record exists but the content adapter cannot read it (10 generator records, see `tests/astro/seoDataAll.test.ts`) | 10 |
| hold-mock | record flagged as a development mock | 0 |

All 32 games are ready. "Ready" is a structural and depth standard only: records are LLM-generated, status
`ready_for_editorial_review`, and neither factual nor arithmetic accuracy is verified.

`ASTRO_INDEX_GATE` controls the gate (`astro/registry/readiness.ts`):
- unset or `report` (default): no behaviour change; held pages remain indexable.
- `enforce`: hold-* pages get `<meta name="robots" content="noindex, follow">`; they keep their canonical, content and links.
  Verified: an enforce build has exactly 349 such pages (= the classified hold pages) and 208 indexable pages.

Metadata overrides (`astro/registry/meta-overrides.json`) are empty by default, so no title or description changes until approved.

## 4. Sitemap
The existing `public/sitemap.xml` is protected and untouched. Candidates are generated beside it:
`sitemap-candidate-all.generated.xml` (556 URLs: every page in the Astro build) and `sitemap-candidate-gated.generated.xml` (207 URLs).
They contain no `<lastmod>` (records only carry "Month YYYY" text; an inaccurate lastmod is worse than none) and drop the two
leaked `/tools/science` and `/tools/developers` URLs. The 44 `/encyclopedia` URLs of the current sitemap are not in the candidates
until the Encyclopedia is migrated (Sanity stage). The script prints the comparison with the current sitemap.

## 5. Internal linking
- Header, footer, directories and cards are real `<a href>` links; the homepage links all 511 tools; hubs list their tools by category.
- Every tool page links to 8-12 related tools: explicit related tools first, then a deterministic rotation through its category
  (6 links) and its hub (2 links). This replaces the legacy "first 6 tools of the category" fallback, which left 138 tools with
  only two inbound links. Every game links to 6 other games.
- Test: every tool has >= 5 inbound links and >= 6 outbound tool links; every game >= 3 inbound; no page links to a missing page
  (only `/encyclopedia` is allowed until it is migrated).

## 6. Structured data
WebApplication, BreadcrumbList (real URLs; the legacy hash-fragment URLs are gone), HowTo, FAQPage (all answers also present in
the HTML as native `<details>`), CollectionPage and ItemList for hubs and the Mind Suite, WebSite on the homepage.

## 7. Encyclopedia (Stage 40-50)
Articles: `/encyclopedia/<slug>` with unique title/description (from Sanity), self canonical, DefinedTerm + BreadcrumbList + FAQPage
JSON-LD and the full body in the initial HTML. Categories: `/encyclopedia/category/<slug>` (60 per page, further pages at `/page/<n>`).
A-Z index pages are navigational and always `noindex, follow`. Previous slugs are redirect stubs. Tool pages link to guides chosen at
build time (direct matches first, then a rotation so every article receives tool links). Category pages with fewer than 3 articles
are `noindex, follow` only when the gate is enforced (all 21 are thin today). Sitemaps: `/sitemaps/index-candidate.xml` ->
`core-candidate.xml` + `encyclopedia/<n>.xml` (5,000 URLs per file, real `lastmod` from Sanity `_updatedAt`).

## 8. Known open items
Related Sanity guides, share buttons and the Encyclopedia (Sanity stages); metadata-length review for hubs and tools (needs the
owner's decision on `meta-overrides`); numeric verification of worked examples (not part of this gate).
