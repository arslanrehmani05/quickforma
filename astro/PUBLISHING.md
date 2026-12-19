# Encyclopedia publishing architecture

How an article published in Sanity Studio becomes a public page, designed for 1,800+ articles a year
and measured at 20,000. Sanity Studio, its schemas, parser, validation and publishing workflow are **not touched**.

## Data flow
```
Editor publishes in Studio (unchanged)
        |
        |  every 15 min: .github/workflows/encyclopedia-rebuild.yml
        v
scripts/encyclopedia_sync_check.mjs   reads PUBLIC data only:
   Sanity manifest (_id + _rev of published articles/categories)   vs   live /build-manifest.json (same hash function)
        |  different?  -> POST to the Vercel deploy hook (secret). Same? -> nothing happens, no build.
        v
Vercel build (astro build)
   1. astro/lib/encyclopedia/source.ts   manifest (1000/page) -> download only documents whose _rev is not cached
                                         (25 per request, 4 in parallel) -> validate every document -> light index in memory
   2. routes render each article from the on-disk document store (body is never held in memory)
   3. outputs: article pages, previous-slug redirect stubs, category pages (60/page), A-Z pages (100/page, noindex),
      hub, search index, sitemap chunks (5,000 URLs each), build-manifest.json
        v
Static deploy. Publish -> live typically in about 15 min (poll) + build time.
```
Published-only reads: the queries use the same filter as the legacy site (`!(_id in path("drafts.**")) && defined(slug.current)`)
and the `published` perspective. Unpublished or deleted documents disappear from the manifest and therefore from the next build.

## Why this shape scales
* **Change detection costs a few tiny requests at any volume** (ids and revisions only), so polling every 15 minutes never causes a
  pointless build. At 5 articles/day expect at most ~5 builds/day; at 20+/day at most one per 15-minute window that had a publish.
* **Memory is flat**: the index keeps only light metadata; each article body is read from disk while its page renders.
  Measured peak memory: 2.0-2.3 GB at 1,000, 5,000 and 20,000 articles (it does not grow with article count).
* **Bounded page weight at any size**: hub 73-76 KB, category pages <= 112 KB (60 articles per page), A-Z pages <= 69 KB.
* **Deterministic**: identical input produces byte-identical output (tested), so builds can be compared and cached.

### Measured on synthetic articles the size of the live ones (average 62 KB of source JSON), on a developer laptop
| Articles | Pages built | Build time | Peak memory | Output |
| --- | --- | --- | --- | --- |
| 22 (live today) | 614 (whole site) | 64-80 s | ~2 GB | ~120 MB |
| 1,000 | 1,134 (pilot tools) | 75 s | 2.2 GB | 119 MB |
| 5,000 | 5,401 | 140 s | 2.3 GB | 525 MB |
| 20,000 | 21,354 | 456 s (7.6 min) | 2.0 GB | 2.0 GB |

Roughly 23 ms of build time per article (about 7 ms to validate, about 16 ms to render). Vercel hosted machines may differ.
**Vercel limits (official limits page, updated 2026-09-16):** build step 45 minutes; no upper limit on the number of output files;
100 deployments/day on Hobby, 6,000 on Pro. Extrapolating the measured rate, about 100,000 articles would approach the 45-minute cap.
Vercel itself suggests ISR once output reaches roughly 100,000 files.

### Escalation path (decide from measurements, not in advance)
| Trigger | Action |
| --- | --- |
| Build > 15 min (about 35,000 articles) or output > 5 GB | Render older articles on demand (ISR / on-demand rendering via the Vercel adapter, to be verified) and keep recent ones static |
| Daily publications > 100 or builds > 40/day | Add a debounce (batch publishes into one build per hour) before changing architecture |
| Sanity webhook desired for faster publishing | Add a webhook to the deploy hook in the Sanity project settings (needs owner approval; no Studio code change) |

## Failure behaviour (tested in tests/astro/encyclopedia.test.ts)
| Situation | Behaviour |
| --- | --- |
| Sanity unreachable | 4 attempts with backoff, then **the build fails**: the site is never published with a missing Encyclopedia. `ENCYCLOPEDIA_ALLOW_STALE=1` builds from the on-disk cache only (refused if the cache is empty) |
| Article missing title, slug, definition, invalid or reserved slug | Excluded from the build, listed in the report; the rest builds |
| Duplicate slug | The most recently updated document wins; the other is excluded and reported |
| Malformed blocks, FAQs, references, categories, previous slugs | Repaired (the bad part is dropped), listed in the report |
| Article with no body | Builds, flagged as a thin page |
| Duplicate title or meta description between articles | Builds, reported as a warning (editorial defect) |
| More than 20% of documents invalid (`ENCYCLOPEDIA_MAX_EXCLUDED_RATIO`) | **The build fails**: that is a schema or data problem, not a few bad articles |
| Document listed but missing from the store | Excluded, reported |
A previous slug can never shadow a live slug or be claimed twice. Renamed articles keep their old URL as an instant redirect stub
(meta refresh + canonical to the new URL, no noindex), and the old URL is in `redirect-map` for real 301s at cutover.

## Security and credentials
* **The dataset is public**: published documents are readable with no credential (verified with unauthenticated requests: HTTP 200,
  22 articles, 21 categories; drafts are not visible). **The build and the sync check use no token.**
* An optional `SANITY_READ_TOKEN` (server-side only; Astro never exposes it to the browser; never logged) is supported but not required.
  Do NOT use any `VITE_`/`PUBLIC_` variable for credentials.
* Because no token is needed, **the token currently embedded in the legacy site's public JavaScript can be revoked without breaking
  the Astro site** (remove `VITE_SANITY_TOKEN` from Vercel, redeploy, then revoke it in Sanity). Nothing here changes Sanity or Vercel settings.
* The only secret in the pipeline is the Vercel deploy-hook URL (a GitHub Actions secret).

## Activation checklist (status 2026-11-30: NOT yet done; the Astro site is live, but the GitHub secret VERCEL_DEPLOY_HOOK_URL has not been created and the real GitHub workflow test has not been run)
1. Create a Vercel deploy hook for the production branch; store its URL as the GitHub secret `VERCEL_DEPLOY_HOOK_URL`.
2. Merge the workflow to the default branch (GitHub only runs scheduled workflows from the default branch).
3. Optionally set the repository variable `LIVE_SITE_URL`.
4. After cutover, point robots.txt at `/sitemaps/index-candidate.xml` (core sitemap + Encyclopedia chunks) in place of the protected `sitemap.xml`.

## Operations
* Build report (excluded / repaired / warnings): the build log line `[encyclopedia] ...` and
  `node_modules/.cache/quickforma-encyclopedia/report.json` (override the folder with `ENCYCLOPEDIA_CACHE_DIR`).
* Force a rebuild: run the workflow manually with `force`.
* Test at scale locally: `node scripts/dev/encyclopedia_fixture.mjs --count 5000 --out /tmp/qf-enc-5k` then
  `ENCYCLOPEDIA_SOURCE=fixture:/tmp/qf-enc-5k ASTRO_PILOT_ONLY=1 ASTRO_OUT_DIR=./dist-astro-scale npm run astro:build`.

## Editorial rules the pipeline relies on (10-20+ articles a day, many editors)
Unique `seoTitle` and `metaDescription` per article; never reuse another article's SEO text (a live example exists today: the KPI article has
the EOQ title). Do not change a published slug without adding the old one to `previousSlugs`. A category needs at least 3 published
articles to be indexable under the indexing gate (`THIN_CATEGORY_MIN`); today every category has fewer, so they would be noindex,follow in enforce mode.

## Hardening and simulation results (Stage 70–80 and 80–90)
The pipeline is now two workflows: `encyclopedia-rebuild.yml` (decides, every 15 minutes) and `encyclopedia-deploy.yml` (calls the hook; its run list is the trigger history).
Decision logic is `scripts/lib/deploy_guard.mjs`: never trigger on an unreadable live site, batch bursts (10-minute quiet window, 60-minute maximum wait), 30-minute cooldown, 24-per-day ceiling,
fail-safe when GitHub history is unavailable, one deduplicated alert issue.
**Tested locally** (`tests/astro/publishPipeline.test.ts`, 25 tests, real scripts and real workflow shell steps against mock Sanity, live site, GitHub API and a dummy deploy hook):
no-change polls, duplicate-event prevention, burst batching with starvation guard, cooldown, daily ceiling, unreadable live manifest, GitHub API failure, Sanity outage (job fails),
hook retries (2 failures then success; 4 retries then failure), missing secret, deduplicated alert (create versus comment), concurrency and activation configuration, and a simulated publishing day:
| Publishes/day | Deploys | Median publish-to-live | Worst case | Alerts |
| --- | --- | --- | --- | --- |
| 5 | 5 | 25 min | 29 min | 0 |
| 10 | 9 | 23 min | 28 min | 0 |
| 20 | 16 | 24 min | 52 min | 0 |
| 50 | 25 (24 in any 24 h) | 27 min | 284 min | 18 |
| 100 | 25 (24 in any 24 h) | 33 min | 354 min | 23 |
(`node scripts/dev/simulate_publishing_day.mjs`; 15-minute polls, 5-minute builds, defaults.) At 5 to 20 publishes a day the pipeline stays far below the Hobby 100-deployments/day limit.
**Not tested (needs GitHub itself):** the cron schedule, GitHub's concurrency queueing, `gh workflow run` dispatch and permissions, and the real issue creation. These need a run on a test branch (not authorized yet).

## Optional credit and citation fields (sources, author, review)
The site shows these when an entry has them and shows nothing when it does not. They must be added to the Studio's `encyclopedia` type
(the Studio is not in this repository); until then no entry has them and nothing changes on any page.

| Field name | Type | Rules the build enforces |
| --- | --- | --- |
| `sources` | array of objects `{ title, url, publisher }` | `title` and `url` required; `url` must be a normal http(s) web address (javascript:, data:, mailto: and bare words are dropped and reported as a repair); `publisher` optional |
| `author` | string (a reference to the existing `author` document also works: its `name` is used) | shown as "Written by ..." |
| `reviewedBy` | string | shown only together with a valid `reviewedOn` |
| `reviewedOn` | date, written `YYYY-MM-DD` | must be a real calendar date and not in the future; shown only together with `reviewedBy` |

Rules: a review is shown only when a reviewer AND a date are both set (otherwise the build logs "review not shown" and renders no review text),
so the page can never claim a review that was not recorded. Fill `reviewedBy` and `reviewedOn` only when a person actually reviewed the entry.
On the page: a byline under the title, a "Sources" section after the FAQ (also in the "On this page" list), and a schema.org `WebPage` block with
`author`, `reviewedBy`, `lastReviewed` and `citation`, each included only when its data exists. Tests: `tests/astro/encyclopediaSources.test.ts`.
