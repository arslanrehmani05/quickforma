# QuickForma Astro site (live since 2026-11-29)

> The migration is finished: this is the production site. See `MIGRATION-CLOSEOUT.md` for the final state, rollback and backlog. Commands: `npm run dev`, `npm run build` (the production build Vercel runs), `npm run preview`, `npm run typecheck`, `npx vitest run`. The old SPA scripts are kept as `dev:legacy`, `build:legacy`, `preview:legacy` until `src/App.tsx` is decoupled from the tool registry.

Static-first Astro site. It replaced the legacy Vite SPA, whose shell (`index.html`, `src/main.tsx`, `src/App.tsx`) was removed on 2026-12-03; the tool slug to component map is `src/data/toolComponentMap.json`.
The legacy app is untouched and still builds with `npx vite build`; both share `src/` components and `public/`.

| Item | Location |
| --- | --- |
| Config (srcDir `./astro`, outDir `./dist-astro`) | `astro.config.mjs` |
| Pages (home, hubs, legal, `/tools/<id>`, `/mind`, `/mind/<id>`, `/studio`, 404, search index) | `astro/pages/` |
| Layout, header/footer (real links), directories, FAQ | `astro/layouts/`, `astro/components/` |
| Header search (vanilla JS, lazy index) | `astro/scripts/search.ts` |
| Registries generated from the catalogs | `astro/registry/*.generated.json` |
| Hydration policy and measured `<h1>` lists | `astro/registry/island-policy.json` |
| Generated per-tool / per-game island wrappers (gitignored) | `astro/tool-islands/`, `astro/game-islands/` |
| Legacy URL redirect map (input for host 301s; not applied) | `astro/registry/redirect-map.generated.json` |

## Commands
- `npm run astro:registry` regenerates the registries and wrappers and verifies all 511 tools and 32 games.
- `npm run astro:build` regenerates then builds all pages to `dist-astro/` (`ASTRO_PILOT_ONLY=1` builds 3 tools for quick iteration).
- `npm run astro:dev` / `npm run astro:preview`.
- `npm run build` is the production build (sitemap generation, sitemap guard, Astro build). The tracked `public/sitemap.xml` is regenerated at every deploy.

## Rules of this migration
Sanity Studio files, `public/sitemap.xml`, `vercel.json` and the content records are not modified here.
Tests: `tests/astro/` (registry, server-render of every tool and game, SEO data, built-site contract).

## Content readiness, SEO gate and sitemap candidates (Stage 30-40)
- `npx vite-node scripts/astro_content_readiness.ts` classifies all pages and writes `content-readiness.generated.json`,
  `meta-overrides.proposed.generated.json` and the two `sitemap-candidate-*.generated.xml` files (`--check` verifies they are current).
- `ASTRO_INDEX_GATE=enforce npm run astro:build` adds `noindex, follow` to held pages (default `report` changes nothing).
- Use `ASTRO_OUT_DIR=./dist-astro-enforce` to build a second variant without overwriting `dist-astro/`.
- Full rationale: `astro/SEO-ARCHITECTURE.md`.

## Browser smoke tests (dev tool, needs Chrome; not run in CI)
Start Chrome with remote debugging (flags in `scripts/dev/browser/cdp.mjs`), serve the Astro build (`npm run astro:preview`) and the
legacy production build, then:
- `node scripts/dev/browser/smoke_tools.mjs out.json` (all 511 tools, parity with legacy + hydration; `LIMIT=40` for a sample)
- `node scripts/dev/browser/smoke_pages.mjs` (hubs, legal, search, filter, redirect, all 32 games)

## Encyclopedia and publishing (Stage 40-50)
Published Sanity articles are rendered at build time (no browser-side fetching). See `astro/PUBLISHING.md` for the data flow, the
scheduled-rebuild pipeline, measured scale (up to 20,000 articles), failure behaviour and the activation checklist.
Key files: `astro/lib/encyclopedia/` (source, validation, indexes, Portable Text), `astro/pages/encyclopedia/`, `astro/pages/sitemaps/`,
`scripts/encyclopedia_sync_check.mjs`, `.github/workflows/encyclopedia-rebuild.yml`, `scripts/dev/encyclopedia_fixture.mjs`.

## Cutover preparation (Stage 50-60, nothing applied)
- `node scripts/generate_vercel_astro_config.mjs` writes `astro/deploy/vercel.astro.json`: 520 permanent (301) redirects from the redirect map
  (bare tool slugs, `/developer`, leaked hub URLs, `/blog`, `/ledger`, `/category/*`, one query-aware `/mind?game=<id>` rule), the `/studio/:path+`
  rewrite for Studio deep links, cache headers, `trailingSlash: false`, and NO SPA catch-all. The live `vercel.json` is untouched; at cutover copy this file over it.
- `astro/integrations/postbuild.mjs` removes the Netlify `_redirects` from the Astro output. `ASTRO_SWAP_SITEMAP=1` (off by default) publishes the
  sitemap index as `/sitemap.xml` in the build output only; `public/sitemap.xml` is never modified.
- `node scripts/astro_sitemap_diff.mjs [dist]` compares the Astro sitemap with the current one.
- `astro/DEFECT-REPORT-generator-records.md`: the 10 broken generator records, for the content owner.

## Production-readiness rehearsal (Stage 70-80, nothing applied)
- `astro/deploy/CUTOVER-RUNBOOK.md` (cutover, objective rollback triggers, rollback, token sequence), `ENV-INVENTORY.md`, `GIT-PREVIEW-PROCEDURE.md`.
- `astro/INDEXING-GATE-REPORT.md`, `astro/ACCESSIBILITY-REPORT.md`, `astro/DEFECT-REPORT-generator-records.md`.
- `node scripts/audit_redirects.mjs` (520 rules x 1,115 legacy URLs: no chains, loops or shadowed pages), `node scripts/verify_preview.mjs <url>`.
- Publishing pipeline: `.github/workflows/encyclopedia-rebuild.yml` (decide) + `encyclopedia-deploy.yml` (trigger); logic in `scripts/lib/deploy_guard.mjs` (tests: `tests/astro/deployGuard.test.ts`).
- `bash scripts/dev/rehearse_build_failures.sh` rehearses outage, stale-cache, corrupt-cache and repeat builds.
- Behaviour parity: `scripts/dev/browser/smoke_actions.mjs` (buttons, file upload, clipboard, download, print, keyboard, timers, canvas for 511 tools + 32 games).

## Final readiness documents (Stage 80–90, nothing applied)
`astro/deploy/GO-NO-GO-CHECKLIST.md` (verdict and blockers), `ROLLBACK-REHEARSAL.md`, `GIT-PREVIEW-PROCEDURE.md` (push impact), `astro/SECURITY-REMEDIATION-PLAN.md`,
`astro/METADATA-REVIEW.md`, `astro/NUMERIC-VERIFICATION-PLAN.md`, `astro/ACCESSIBILITY-CODEMOD-PROPOSAL.md`, `astro/INDEXING-GATE-REPORT.md` (section 6).
Tools: `bash scripts/push_manifest.sh`, `node scripts/dev/simulate_publishing_day.mjs`, `bash scripts/dev/rehearse_rollback.sh`, `node scripts/astro_worked_example_check.mjs`,
`npx vite-node scripts/astro_metadata_review.ts`, `npx vite-node scripts/astro_numeric_tiering.ts`.

## Stage 90–100 additions
`astro/INPUT-DEFECT-REPORT.md` (critical, live defect), `astro/NUMERIC-VERIFICATION-REPORT.md`, `astro/registry/numeric-verification.json`, `tests/numeric/` (reference cases),
`scripts/dev/browser/verify_numeric.mjs`, `scripts/dev/browser/scan_input_sticks.mjs`, `scripts/dev/rehearse_domain_move.sh`. Studio protections: `astro/pages/studio/index.astro`, `astro/layouts/BaseLayout.astro` (`analytics` prop), header rule in `astro/deploy/vercel.astro.json`.

## Stage 90–100 follow-up (fix branches are LOCAL and separate from this branch)
`astro/INPUT-DEFECT-FIX-REPORT.md`, `astro/NUMERIC-CORRECTIONS-STATUS.md`, `astro/REVIEWER-PACKAGE.md`, `scripts/verify_token_remediation.mjs`, `astro/registry/keystroke-bound-defect-tools.generated.json`.
Local branches (git worktrees next to this repository, all based on production `86c831d`): `hotfix/input-onvaluechange`, `fix/numeric-corrections`. Nothing is pushed or merged.

## Stage follow-up 2 (still local, nothing pushed)
`astro/NUMERIC-AUDIT-511.md` (read-only audit of all 511 tools), `astro/DEBT-CALCULATOR-SPEC.md` (specification only), `scripts/audit_regulatory_classes.ts`, `scripts/audit_constants.mjs`,
`astro/registry/numeric-audit-*.generated.json`. Local branches: `hotfix/input-onvaluechange` (both input fixes) and `fix/numeric-corrections` (seven numeric corrections), separate from this branch.
