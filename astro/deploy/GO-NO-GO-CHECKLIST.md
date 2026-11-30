> **Superseded 2026-11-29:** the release was made on the owner's decision; see `astro/MIGRATION-CLOSEOUT.md` for the final state and the post-launch backlog (plan decision, reviewers, publishing test were deferred or waived by the owner).

# Production go / no-go checklist (updated after Stage 90–100 follow-up). Current verdict: NO-GO

Status values: MET (evidence), PARTIAL, NOT MET, UNKNOWN. A release needs every "blocker" row MET. Nothing here is a schedule: no date forces a release.

## A. The nine launch requirements from the technical review
| # | Requirement | Status | Evidence / what is missing | Owner | Approval needed |
| --- | --- | --- | --- | --- | --- |
| 1 | Successful Git-based Vercel build | **MET (on a preview project)** | New project `quickforma-astro-git`, Ready in 1 m 51 s from the Git push, 614 pages, `verify_preview` 618/618, manifest byte-identical across two builds, 0 secrets in deployed JS. `GIT-PREVIEW-PROCEDURE.md` RESULT section. Still to repeat on the final merged branch | Claude |
| 2 | Verified rollback procedure | **PARTIAL (strong)** | In-project rollback 19 s, roll-forward 27 s, failed deploy cannot replace live; **cross-project domain move 10 s and back 6 s on a disposable domain** (`ROLLBACK-REHEARSAL.md`). Real custom-domain DNS/certificate behaviour not rehearsed | Claude + owner | a registered test domain, if wanted |
| 3 | Sanity token exposure resolved | **MET** | Viewer token; variable removed from Production and Preview, production redeployed without cache, live bundle scan 0 hits (15 files, 9.1 MB), token revoked in Sanity by the owner, site and public dataset verified afterwards (2026-11-28) | Owner (done) |
| 4 | Vercel commercial plan confirmed | **NOT MET** | Account is **Hobby** (confirmed by API). Hobby is for personal, non-commercial use; the site is intended to be advertising-supported | **Owner** | plan upgrade or written acceptance |
| 5 | Ten broken generator records resolved or safely excluded | **PARTIAL** | Exclusion exists (gate puts them `noindex`) but the gate is not active; records not fixed (`DEFECT-REPORT-generator-records.md`) | Content owner | gate activation approval |
| 6 | Indexing and metadata decisions finalized | **NOT MET** | `INDEXING-GATE-REPORT.md` section 6 (launch-set choice), `METADATA-REVIEW.md` (57/86 unflagged, 15 drafts), `NUMERIC-VERIFICATION-PLAN.md` (0 of 162 verified) | Owner + lead | decisions |
| 7 | Final sitemap and URL parity verified | **PARTIAL** | Candidate sitemap vs current: 563/565 identical, 2 leaked URLs dropped, 37 added. Live sitemap equals committed sitemap (565). 520 redirects audited against 1,115 legacy URLs, 0 problems, 564/564 on a real preview. Not yet done on a Git-built deployment with `ASTRO_SWAP_SITEMAP=1` | Claude | none (part of item 1) |
| 8 | Studio, GA4, Clarity and crawler restrictions tested | **PARTIAL (implemented and tested locally; to be verified on a Git build)** | Studio is now `noindex, nofollow, noarchive` (meta + `X-Robots-Tag` + `Cache-Control: private, no-store`) and carries no GA4/Clarity; GA4/Clarity remain on every other page (tests). `verify_preview.mjs` now checks these plus Googlebot/Bingbot/GPTBot user-agent fetches of 16 URLs. No `Disallow` (it would stop crawlers from seeing the noindex). Studio code unchanged. Original finding: | GA4 and Clarity are present on Astro pages (tests). **Studio is crawlable** (`robots.txt` has no disallow and the page has no noindex meta) **and loads GA4 and Clarity**, the same as the legacy site today; Clarity could record editors' Studio sessions. Crawler (Googlebot/Bingbot user-agent) fetches on a deployed build not yet run | Claude | code change authorization (small: noindex + no analytics on `/studio`, `X-Robots-Tag` header, `Disallow: /studio`) |
| 9 | Final production go/no-go review | **NOT MET** | after 1–8 | Technical lead | |

## A2. Product-quality blockers (Stage 90–100 and follow-up). Verdict stays NO-GO
| # | Blocker | Status | Evidence / what is missing | Owner |
| --- | --- | --- | --- | --- |
| 10 | Typed input overwritten in 150 tools (event-object bug), live in production | **FIX PREPARED, not shipped** | branch `hotfix/input-onvaluechange` (`02a729b`, from production `86c831d`): 600 handlers in 147 files; guard test; real-typing before/after (150/150 broken -> fixed; 0/52 controls regress). `INPUT-DEFECT-FIX-REPORT.md`. Needs approval to push (blocked by the token) and a production deploy approval | Owner |
| 10b | **Second input defect: a bound applied on the first keystroke** (150 became 10050): 62 tools / 89 inputs | **FIX PREPARED, not shipped** | `hotfix/input-onvaluechange` `aab44f5` (visual/a11y/keyboard regression evidence for the 6 DraftInput tools: 144/144 checks pass, `docs/draftinput-visual-regression/REPORT.md`; real screen-reader test still outstanding): draft-while-focused `InputField` + `DraftInput` (6 raw-input tools converted); 21 + 7 unit tests; real-browser scenarios S1-S9 on 82 tools / 233 inputs: 0 failures. `INPUT-DEFECT-FIX-REPORT.md` | Owner |
| 11 | Numeric defects corrected so far: take-home, loan payoff, GPA scale, SBA fee, payroll year, employer SS base, side-hustle SE cap, Roth IRA, eBay fees, stock-option AMT, HSA, bonus withholding (plus SBA prime default and two relabels) | **FIXES PREPARED, not shipped, not signed off** | branch `fix/numeric-corrections` head `e56e125`: independent commits, primary sources, 252 tests, tsc clean. `NUMERIC-CORRECTIONS-STATUS.md` | Claude + reviewers |
| 11b | Numeric reviewer sign-off | **NOT MET: all 25 tools `pending_external_review`** | no reviewer engaged; `REVIEWER-PACKAGE.md` is the recruiting brief (CPA/EA, SBA 7(a) specialist, registrar or credential evaluator); automated tests establish computational consistency, not legal or financial correctness | Owner |
| 11c | Further numeric defects | **OPEN** | `NUMERIC-AUDIT-REGISTER.md`: of 194 externally dependent tools, 20 resolved against a source, 30 triaged but unverified (blocked sources or need a reviewer), 144 not yet reviewed. SUTA state table, Etsy/PayPal fees and academic scales remain unverified; debt snowball needs a functional build (`DEBT-CALCULATOR-SPEC.md`) | Claude + owner |
| 12 | "ready" must include "works" (typed values stick, in-range values typeable) | **NOT MET** | detectors exist (`scan_input_sticks.mjs`, `verify_typing_inrange.mjs`); not yet part of the gate | Claude |
| 13 | Sanity token still public | **MET (resolved 2026-11-28)** | see row 3 | Owner (done) |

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
