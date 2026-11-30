> **Production state, 2026-11-30:** the live project is `quickforma` (one project; the temporary Astro projects were deleted). Its project settings are framework Astro, install `npm ci`, build `npm run build:sitemap && node scripts/check-sitemap.mjs && npm run astro:build` (identical to `npm run build`), output `dist-astro`, Node 24.x; `package.json` now also declares `engines.node >= 24`. `ASTRO_INDEX_GATE` and `ASTRO_SWAP_SITEMAP` are **not set**, so the live `/sitemap.xml` is the 565-URL generator output and no page is held by the gate. The table below is the original cutover plan; where it says `ASTRO_SWAP_SITEMAP=1` at cutover, that step was deliberately not taken. `VERCEL_DEPLOY_HOOK_URL` (a GitHub Actions secret, not a Vercel variable) has not been created yet; see PUBLISHING.md.

# Environment variable inventory (names only; no values appear here or in the repository)

Audited by reading every `process.env.*` / `import.meta.env.*` in `astro/`, `astro.config.mjs`, `scripts/`, `.github/`, `sanity.config.ts`, `src/lib/sanity.ts`
and the Encyclopedia page files that the Astro build imports. Nothing was changed in any Vercel project.

## A. The new Astro Vercel project (production scope)
**Nothing is strictly required.** Every variable below is optional and has a safe default, so a build with no variables at all succeeds.
| Variable | Needed? | Default | Value at cutover | Notes |
| --- | --- | --- | --- | --- |
| `SANITY_PROJECT_ID` | no | built-in project id | leave unset | Encyclopedia build reads the public CDN |
| `SANITY_DATASET` | no | `production` | leave unset | |
| `SANITY_READ_TOKEN` | no | none | leave unset | Optional, server-side only, never printed; the dataset is public so none is needed |
| `ASTRO_INDEX_GATE` | decision | unset = report (no noindex) | `enforce` only after written approval | adds `noindex, follow` to held pages |
| `ASTRO_SWAP_SITEMAP` | cutover | unset (off) | `1` | publishes the sitemap index as `/sitemap.xml` in the build output |
| `ENCYCLOPEDIA_MAX_EXCLUDED_RATIO` | no | `0.2` | leave unset | build fails if more than 20% of documents are invalid |
| `ENCYCLOPEDIA_CACHE_DIR` | no | `node_modules/.cache/quickforma-encyclopedia` | leave unset | a Vercel build cache may or may not keep it between builds; the pipeline works either way (it only costs re-download time) |
| `SANITY_API_HOST` | **never** | none | must be unset | test hook only |
| `ENCYCLOPEDIA_SOURCE` | **never** | none | must be unset | `fixture:` mode for tests; would publish synthetic articles |
| `ENCYCLOPEDIA_ALLOW_STALE` | **never** | none | must be unset | would let a build ship stale content when Sanity is down |
| `ASTRO_PILOT_ONLY` | **never** | none | must be unset | would build only 3 tools |
| `ASTRO_OUT_DIR` | no | `./dist-astro` | leave unset | Vercel "Output Directory" must then be `dist-astro` |
| `VITE_SANITY_PROJECT_ID`, `VITE_SANITY_DATASET`, `VITE_SANITY_API_VERSION` | no | built-in values | leave unset | read by the shared Studio config with defaults |
| `VITE_SANITY_TOKEN` | **do not set** | empty | must be unset | see canary test below |

Project settings to enter (not variables): Install `npm ci`; Build `npm run astro:build`; Output `dist-astro`; Node 24.x (the version used for every measurement; no `engines` field exists in `package.json`).

## B. GitHub Actions (not active)
| Name | Kind | Purpose |
| --- | --- | --- |
| `VERCEL_DEPLOY_HOOK_URL` | secret | the only secret in the pipeline; anyone holding it can trigger a build |
| `LIVE_SITE_URL` | variable, optional | default `https://www.quickforma.com` |
| `QUIET_MINUTES`, `MAX_WAIT_MINUTES`, `COOLDOWN_MINUTES`, `MAX_DEPLOYS_PER_DAY` | variables, optional | defaults 10 / 60 / 30 / 24 |
| `GITHUB_TOKEN` | automatic | used to read the deploy workflow's run history and open the alert issue |

## C. The existing (legacy) Vercel project
Unchanged. It uses the `VITE_*` variables at build time (`vite build`). `VITE_SANITY_TOKEN` there is the public-bundle token to be removed and revoked
in the order given in `CUTOVER-RUNBOOK.md` section 6. Reminder: `npm run build` (legacy) runs `build:sitemap`, which rewrites `public/sitemap.xml`; `npm run astro:build` does not.

## D. Dev-tool variables (local only)
`ASTRO_URL`, `LEGACY_URL`, `AUDIT_URL`, `WORKERS`, `LIMIT`, `ONLY`, `DIST`, `VERCEL_BYPASS_SECRET`, `QUIET_MINUTES`... are read by scripts under `scripts/` and are never needed by a build.

## E. Canary test: a `VITE_` token cannot reach the Astro output
Reproduce: `VITE_SANITY_TOKEN=CANARY_A SANITY_READ_TOKEN=CANARY_B ASTRO_PILOT_ONLY=1 ASTRO_OUT_DIR=./dist-astro-canary npm run astro:build`, then
`grep -r CANARY_ dist-astro-canary <build log> node_modules/.cache/quickforma-encyclopedia`. Result recorded in the Stage 70–80 report.
