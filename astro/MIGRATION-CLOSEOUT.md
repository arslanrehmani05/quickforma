# Migration close-out: Vite SPA to Astro 5 (live 2026-11-29)

## Final state
- **Live:** www.quickforma.com and quickforma.com serve Astro 5 + React islands from the Vercel project `quickforma` (GitHub `main`). Launched 2026-11-29 21:36 PKT (`main` fast-forwarded `86c831d` to `46b386a`); Vercel build 2 m 1 s.
- **Vercel project settings:** framework Astro, install `npm ci`, build `npm run build:sitemap && node scripts/check-sitemap.mjs && npm run astro:build`, output `dist-astro`, Node 24.x. `vercel.json` holds routing only (518 redirects, one studio rewrite, headers).
- **URLs:** all 565 URLs of the old sitemap exist as pages (`/tools/science` and `/tools/developers` stay real pages with a canonical to the hub). Bare tool slugs, `/mind?game=`, `/developer` and `/blog` redirect (301). Nothing is `noindex` except `/studio`, the 404 page and the 12 new Encyclopedia A-Z index pages. The indexing gate is off.
- **Sitemap:** regenerated at every deploy from the tool catalog, the ready Mind Suite games and Sanity (597 URLs since 2026-12-02: 565 plus the 32 `/mind/<game>` pages); the build fails if it drops below 560.
- **Evidence:** `astro/PARITY-REPORT.md` (565 URLs compared in a browser), `astro/INTEGRATION-MERGE-REPORT.md`, `astro/deploy/GIT-PREVIEW-PROCEDURE.md` (results 1 and 2). Live check after launch: 616/616 `verify_preview` checks, Googlebot 200 on sampled URLs, redirects, Studio, analytics tags.
- **Tests at launch:** tsc clean, vitest 523 passed / 0 failed, 511/511 template audit, numeric browser verification all pass, real-typing scan 511/511 tools.

## Rollback (kept until the day-7 review)
Vercel, project `quickforma`, Deployments: promote `quickforma-kugnvostr` (the last Vite production deployment). The team decided to fix forward, so this is the escape hatch only.

## Day-7 review (2026-12-06) then delete
Watch Search Console. Roll back or investigate if: 5xx on key pages, crawler blocked, indexed pages down more than 15% at day 7, clicks down more than 30% for 3 days. If healthy: delete the old Vite deployments in Vercel (rollback no longer needed).

## Backlog after the migration (ordinary work, not part of the migration)
1. Done 2026-12-03: the old SPA shell (`index.html`, `src/main.tsx`, `src/App.tsx`) is removed. The tool slug to component map now lives in `src/data/toolComponentMap.json`, read by the registry generator, the content context collector, the template audit and the tests. `vite.config.ts` stays for vitest.
2. Numeric reviewers: all 25 tier-A tools remain `pending_external_review`; 137 of 194 externally dependent tools are not yet reviewed (`astro/NUMERIC-AUDIT-REGISTER.md`).
3. Content: done. All 511 tools and 32 games have dedicated, ready records (tool batches 4 to 23, games audit PR #27). Stale-figure audit on 2026-12-03: the year-based tax libraries (payroll, take-home pay, bonus, side hustle, Roth IRA, HSA, stock options, employer cost) already use 2026 and 2027 figures; platform fees were rechecked and three were corrected (Amazon FBA standard storage $0.78 per cubic foot January to September, Mercari's 10% selling fee since 2025-01-06 with $0 Direct Deposit and $3 Instant Pay, Indiegogo processing 3% + $0.20). TikTok Shop stays at TikTok's published 6% (some sellers report 8%; unconfirmed).
4. Vercel plan: Hobby is non-commercial; upgrade to Pro (or review the terms) before ads go live.
5. Optional: real screen-reader test; publishing-workflow test on a real branch (`astro/PUBLISHING.md`); the 12 new A-Z pages can be added to the sitemap once the first weeks look stable (the 32 game pages were added on 2026-12-02).

## Post-launch log (2026-11-30)
Done on branches after launch (see the pull requests): accessibility pass, phone-first header/footer/home, installable app (manifest, service worker, /app), phone usability fixes across all tools, thousands separators, 2027 tax year in eight tools (IRS Rev. Proc. 2026-35 and 2026-24, IRS Notice 2026-66, SSA wage base), the ten broken generator records, 105 meta descriptions in range (titles kept), a privacy policy and About page that match what the site actually does (analytics disclosed, no ads claimed), and baseline security headers (nosniff, referrer policy, same-site framing, unused browser features off).
Still open (updated 2026-12-03): day-7 review (2026-12-06) and deleting the Vite deployments after it; numeric reviewers; confirm Microsoft Clarity masking mode in the Clarity dashboard and then state it in the privacy policy; Vercel plan before ads.
