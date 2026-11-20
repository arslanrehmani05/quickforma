# Production go / no-go checklist (Stage 80–90). Current verdict: NO-GO

Status values: MET (evidence), PARTIAL, NOT MET, UNKNOWN. A release needs every "blocker" row MET. Nothing here is a schedule: no date forces a release.

## A. The nine launch requirements from the technical review
| # | Requirement | Status | Evidence / what is missing | Owner | Approval needed |
| --- | --- | --- | --- | --- | --- |
| 1 | Successful Git-based Vercel build | **NOT MET** | Clean-room local build passes (614 pages, 80 s, 2.2 GB, manifest identical). Not yet built by Vercel from Git. Procedure and push impact: `GIT-PREVIEW-PROCEDURE.md` | Claude + owner | push, new Vercel project |
| 2 | Verified rollback procedure | **PARTIAL (strong)** | In-project rollback 19 s, roll-forward 27 s, failed deploy cannot replace live; **cross-project domain move 10 s and back 6 s on a disposable domain** (`ROLLBACK-REHEARSAL.md`). Real custom-domain DNS/certificate behaviour not rehearsed | Claude + owner | a registered test domain, if wanted |
| 3 | Sanity token exposure resolved | **NOT MET** | Live bundle exposes a token (confirmed). Plan with exact order: `SECURITY-REMEDIATION-PLAN.md`. Token role unknown | **Owner** | Vercel env change, production redeploy, Sanity revoke |
| 4 | Vercel commercial plan confirmed | **NOT MET** | Account is **Hobby** (confirmed by API). Hobby is for personal, non-commercial use; the site is intended to be advertising-supported | **Owner** | plan upgrade or written acceptance |
| 5 | Ten broken generator records resolved or safely excluded | **PARTIAL** | Exclusion exists (gate puts them `noindex`) but the gate is not active; records not fixed (`DEFECT-REPORT-generator-records.md`) | Content owner | gate activation approval |
| 6 | Indexing and metadata decisions finalized | **NOT MET** | `INDEXING-GATE-REPORT.md` section 6 (launch-set choice), `METADATA-REVIEW.md` (57/86 unflagged, 15 drafts), `NUMERIC-VERIFICATION-PLAN.md` (0 of 162 verified) | Owner + lead | decisions |
| 7 | Final sitemap and URL parity verified | **PARTIAL** | Candidate sitemap vs current: 563/565 identical, 2 leaked URLs dropped, 37 added. Live sitemap equals committed sitemap (565). 520 redirects audited against 1,115 legacy URLs, 0 problems, 564/564 on a real preview. Not yet done on a Git-built deployment with `ASTRO_SWAP_SITEMAP=1` | Claude | none (part of item 1) |
| 8 | Studio, GA4, Clarity and crawler restrictions tested | **PARTIAL (implemented and tested locally; to be verified on a Git build)** | Studio is now `noindex, nofollow, noarchive` (meta + `X-Robots-Tag` + `Cache-Control: private, no-store`) and carries no GA4/Clarity; GA4/Clarity remain on every other page (tests). `verify_preview.mjs` now checks these plus Googlebot/Bingbot/GPTBot user-agent fetches of 16 URLs. No `Disallow` (it would stop crawlers from seeing the noindex). Studio code unchanged. Original finding: | GA4 and Clarity are present on Astro pages (tests). **Studio is crawlable** (`robots.txt` has no disallow and the page has no noindex meta) **and loads GA4 and Clarity**, the same as the legacy site today; Clarity could record editors' Studio sessions. Crawler (Googlebot/Bingbot user-agent) fetches on a deployed build not yet run | Claude | code change authorization (small: noindex + no analytics on `/studio`, `X-Robots-Tag` header, `Disallow: /studio`) |
| 9 | Final production go/no-go review | **NOT MET** | after 1–8 | Technical lead | |

## A2. New blockers found in Stage 90–100
| # | Blocker | Status | Evidence | Owner |
| --- | --- | --- | --- | --- |
| 10 | **150 tools (29%) overwrite what the visitor types**; 19 of the 61 "ready" tools. A live production defect | **NOT MET** | `INPUT-DEFECT-REPORT.md`, `astro/registry/input-defect-tools.generated.json` | Owner + Claude (fix needs approval; hotfix candidate for `main`) |
| 11 | Numeric accuracy: of the 25 highest-stakes tools, 0 verified, 6 with wrong or stale numbers, 8 unusable, 2 partial, 9 pending reviewer sign-off | **NOT MET** | `NUMERIC-VERIFICATION-REPORT.md`, `astro/registry/numeric-verification.json` | Owner + qualified reviewer |
| 12 | "ready" must include "works": add the typed-value check to the release checklist and the readiness gate | NOT MET | | Claude |

## B. Engineering evidence already in place (all MET)
Tests 250/250 and `tsc` clean (re-run after each change); 511 tools and 32 games behaviour parity, 0 real differences; redirect audit; reproducible clean-room build; failure and recovery rehearsal (outage, stale cache, corrupted cache, repeat build identical); publishing pipeline simulation (25 tests); no secret in the repository or its history; protected files unchanged.

## C. Additional conditions I recommend before GO
| Condition | Status |
| --- | --- |
| Publishing workflow run on a real test branch (cron, concurrency queue, dispatch permissions, issue creation) | NOT MET (needs push) |
| `ASTRO_INDEX_GATE` value and launch set decided; numeric verification of tier A1 (25 tools) completed or those tools held `noindex` | NOT MET |
| Googlebot/Bingbot-UA fetches of 20 URLs return 200 on the deployed build (no firewall challenge) | NOT MET |
| Search Console baseline exported at T-24 h; GA4 hourly baseline captured | NOT MET (day-of) |
| Two people available for the cutover window; Encyclopedia publishing frozen 24 h before | NOT MET (day-of) |
| Legacy accessibility fixes: explicitly **not** a blocker (separate project, `ACCESSIBILITY-CODEMOD-PROPOSAL.md`) | n/a |

## D. Decision rule
GO only if every row in A is MET and every row in C is MET or explicitly waived in writing by the technical lead. A single NOT MET in A is NO-GO.
