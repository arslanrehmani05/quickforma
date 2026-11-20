# Production cutover and rollback runbook (Stage 70–80 draft, NOT executed)

Nothing in this document has been done. Every step that changes an external system needs separate written approval.
All commands are reproducible from the repository. `<prod>` = https://www.quickforma.com.

## 0. Strategy: new project, move the domain, keep the old project untouched
The legacy site stays live in the existing Vercel project (`quickforma`) with its settings, environment variables and deployment history unchanged.
The Astro site is deployed from Git to a **new** Vercel project and rehearsed on its own `*.vercel.app` URL. Cutover is then moving the
domain `www.quickforma.com` between the two projects (same Vercel account, so DNS records at the registrar do not change if they already point to Vercel).
**Rollback is moving the domain back** (minutes), because the old project and its last good production deployment are never modified.
Why not change the existing project in place: build command, output directory and `vercel.json` are project-wide, so an in-place switch has no
side-by-side phase and its rollback is a redeploy of the old code, not an alias switch.

## 1. Preconditions (all must be true; owner = who signs it off)
| # | Condition | Evidence | Owner |
| --- | --- | --- | --- |
| 1 | Git-based preview build succeeded (install from lockfile, build, 45-min cap, memory) | build log link, duration, peak memory | Claude + owner |
| 2 | `node scripts/verify_preview.mjs <git-preview-url>` passes 100% (attach output) | output | Claude |
| 3 | Behaviour parity report: zero unexplained differences (`stage3/actions.json` summary) | report | Claude |
| 4 | Full test suite, `tsc` and `node scripts/audit_redirects.mjs` pass on the release commit | CI/local output | Claude |
| 5 | Vercel plan is Pro (or the owner accepted the Hobby non-commercial terms in writing) | plan screenshot | Owner |
| 6 | Token remediation sequence completed (section 6) | Sanity project settings | Owner |
| 7 | Indexing gate decision recorded (`astro/INDEXING-GATE-REPORT.md`) and `ASTRO_INDEX_GATE` value chosen | decision | Owner + lead |
| 8 | 10 broken generator records fixed, or their pages accepted as `noindex` | content owner note | Content owner |
| 9 | Rollback rehearsed once on the preview project (domain alias moved and moved back) | timings | Claude + owner |
| 10 | Cutover window chosen: low-traffic hours, two people available for 2 hours, no Encyclopedia publishing planned | calendar | Owner |

## 2. Cutover steps (T = start)
1. **T-24 h**: freeze Encyclopedia publishing. Export GSC coverage, performance (queries, pages) and sitemap status as the baseline. Note GA4 hourly sessions for the last 14 days.
2. **T-1 h**: new project environment variables set from `ENV-INVENTORY.md` (production scope). `ASTRO_SWAP_SITEMAP=1`. `ASTRO_INDEX_GATE` per decision.
3. **T-0**: deploy the release commit to the new project's production target; wait for Ready. Run `node scripts/verify_preview.mjs https://<new-project>.vercel.app` (use the protection-bypass header if protection is on). Must be 100%.
4. Run the browser smoke suites against the new URL: `smoke_pages.mjs`, `smoke_tools.mjs`, `smoke_encyclopedia.mjs` (adjust `ASTRO_URL`). Zero problems.
5. **Move the domain** `www.quickforma.com` (and the apex redirect) to the new project in Vercel. Record the time. Do not delete the old project or its deployments.
6. Within 5 minutes run `node scripts/verify_preview.mjs https://www.quickforma.com` and the section 4 trigger checks.
7. In Google Search Console: submit `https://www.quickforma.com/sitemap.xml` (now the sitemap index), keep the old property settings, use URL Inspection on `/`, one hub, one tool, one game, one Encyclopedia article (live test) and confirm "URL is available to Google".
8. Update `robots.txt` only if the post-build swap did not already point it at the index (it does with `ASTRO_SWAP_SITEMAP=1`).
9. Resume Encyclopedia publishing only after the deploy-hook workflow has been activated and tested on a test branch (separate approval).

## 3. Monitoring windows
| Window | What | How |
| --- | --- | --- |
| T+5 min | verify script, Studio login, GA4 realtime, 10 spot-check tools | section 4 checks |
| T+1 h | Vercel logs: 5xx and 4xx rates, function errors; GA4 sessions vs baseline | Vercel observability, GA4 |
| T+24 h | GSC crawl stats (response codes, host status), coverage, sitemap processed, GA4 daily totals | GSC, GA4 |
| T+7 d | GSC indexed pages and impressions vs baseline, redirect/404 report, Core Web Vitals report | GSC |

## 4. Objective rollback triggers (any ONE of the first six = roll back immediately; the last two need a joint owner + SEO-lead decision)
| # | Trigger | Threshold | How measured |
| --- | --- | --- | --- |
| 1 | 5xx on important pages | any 5xx on the 20 sampled key pages in 2 consecutive checks 2 min apart, or > 1% of requests over 10 min | verify script + Vercel logs |
| 2 | Tool/game failure | any of the top 10 tools or any game fails to render/respond in the browser smoke, or > 2% of all 511 tools + 32 games fail | `smoke_tools.mjs`, `smoke_pages.mjs` |
| 3 | Crawler blocked | Googlebot-UA and Bingbot-UA requests to 20 sample URLs return anything other than 200 (403/429/challenge) | `curl -A` checks + Vercel firewall logs |
| 4 | Canonical or sitemap broken | any sampled page whose canonical is not its own absolute URL; `/sitemap.xml` not 200 XML; sitemap URL count outside ±5% of the expected build count | verify script, `astro_sitemap_diff.mjs` |
| 5 | Studio failure | `/studio` or a deep link such as `/studio/structure` does not show the Sanity login within 10 s, or CORS errors appear | `smoke_encyclopedia.mjs`, manual |
| 6 | Analytics failure | GA4 realtime shows no page views for 15 min while baseline traffic is > 0, or the GA4/Clarity tags are missing from the HTML | GA4, `curl <prod> \| grep G-YF1E8G3EDE` |
| 7 | Material loss of indexed URLs | GSC indexed pages down > 15% vs baseline at day 7, or "Page with redirect"/"Not found" up > 5% of the baseline index | GSC |
| 8 | Demand loss | clicks down > 30% vs the 14-day same-weekday baseline for 3 consecutive days with no external cause | GSC, GA4 |
Triggers 7 and 8 are slow signals: before rolling back, check whether the cause is the migration (compare URL groups) and note that a rollback does not
instantly restore rankings either.

## 5. Rollback procedure
1. Decide by the table above; record the trigger and time.
2. In Vercel, move `www.quickforma.com` back to the old project (same-project rollback timing measured: about 20 s; cross-project domain move timing is NOT yet rehearsed, see `ROLLBACK-REHEARSAL.md`) (it still serves its last good production deployment; verify that deployment is "Current" and Ready before the cutover starts). Typical effect: minutes.
3. Verify: `<prod>` serves the legacy SPA (`curl -s <prod> | grep -c 'id="root"'` = 1), tools load, Studio loads.
4. Re-submit the **old** sitemap in GSC if the index sitemap was submitted; revert `robots.txt` to the previous `Sitemap:` line (it is part of the old deployment, so it returns with the alias).
5. Leave the new project and the failing deployment intact for diagnosis. Do not delete anything. If the rollback was done *inside* a project (`vercel rollback`), note that Vercel then pauses auto-assignment of new deployments to the domain: the way forward is to promote a Ready **production** deployment, not to push (rehearsed, 27 s).
6. Write the incident note: trigger, evidence, fix, new rehearsal date.
What a rollback cannot undo: Google may already have recrawled some URLs and cached 301s for the legacy aliases (browsers cache 301s too). Existing public
URLs (`/tools/<id>`, hubs, `/encyclopedia/*`) are unchanged by the migration, so only alias URLs are affected; keep the window short.

## 6. Sanity token remediation (separate approval; never paste the token anywhere)
1. Confirm the dataset is publicly readable without a token: `curl -s "https://60xo4tvv.apicdn.sanity.io/v2026-01-01/data/query/production?query=count(*%5B_type%3D%3D%22encyclopedia%22%5D)"` returns a result (done in Stage 40–50: 22 articles).
2. After the Astro site is live and verified, remove `VITE_SANITY_TOKEN` from the OLD project's environment variables and redeploy it only if it is still serving traffic (it is not after cutover; before cutover this keeps the legacy site working because reads are public).
3. Verify Encyclopedia pages still load without the variable (legacy preview deployment, then Astro).
4. Revoke the token in Sanity (Manage → API → Tokens).
5. Verify the Astro site builds and Studio logs in after revocation. Astro never reads a `VITE_` variable for credentials (canary test in `ENV-INVENTORY.md`).

## 7. Open decisions that gate this runbook
Vercel plan; indexing gate value; broken generator records; whether the 86 metadata overrides are applied before or after cutover (recommended: after, so
cutover changes one thing); activation date of the publishing workflow.
