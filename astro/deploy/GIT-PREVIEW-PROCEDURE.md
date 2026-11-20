# Git-based Vercel preview build: exact procedure and requirements (NOT executed; needs separate push approval)

Purpose: prove that Vercel can build the site from the repository (install from the lockfile, generate the registry, fetch Sanity, build 600+ pages,
finish inside the build limits), which a prebuilt-output preview cannot prove.

## 1. What would be pushed
| Item | Value |
| --- | --- |
| Branch | `astro-migration` (already on `origin` at `44dd82f`, Stage 20–30) |
| Local commits not yet on `origin` | 5 at the time of writing, `2bee3c5`..HEAD: Stage 30–40, 40–50, 50–60, 60–70 and 70–80 work. `git rev-list --count origin/astro-migration..HEAD` |
| Range to review | `git log --oneline origin/astro-migration..HEAD` and `git diff --stat origin/astro-migration..HEAD` (about 65 files, about 14.6k generated/registry lines before Stage 70–80) |
| Relative to `main` | `git diff --stat main..astro-migration`: 371 files. Most come from backup commit `ea62ea6` (content records, `src/engine/content`, `src/types/content`, tests) that `main` does not contain, plus `astro/`, `scripts/`, `tests/astro/`, `.github/workflows/` |
| Protected files changed vs `main` | `package.json`, `package-lock.json` (Astro + React integration, exact pins) and `public/sitemap.xml` (the 565-URL sitemap preserved by the backup commit). `vercel.json`, `sanity.config.ts`, `sanity.cli.ts`, `src/sanity/**`, `src/pages/StudioPage.tsx`, `src/lib/sanity.ts` are identical to `main` |
| Not pushed | local `dist-*` outputs, `.env*`, `.vercel/` (all gitignored), the scratchpad |
Before pushing, the exact commit list, `git diff --stat` and a secret scan (below) will be shown again for approval.

## 2. Secret scan (run again immediately before any push; result recorded in the Stage 70–80 report)
`git diff origin/astro-migration..HEAD | grep -nE "(sk[A-Za-z0-9]{30,}|hooks\.vercel\.com/|BEGIN (RSA|PRIVATE)|token *[:=] *['\"][A-Za-z0-9_-]{20,})"` must print nothing; `git ls-files | grep -E "(^|/)\.env"` must list only `.env.example`.
Workflows contain secret NAMES only (`secrets.VERCEL_DEPLOY_HOOK_URL`), never values.

## 3. Side effect to approve explicitly: the existing project will build the pushed branch too
If the existing Vercel project `quickforma` is connected to this repository, **every pushed branch triggers a preview build there with its legacy settings**
(`npm run build` = sitemap script + `tsc` + `vite build`), using its preview-scope environment variables. This is harmless to production (previews do not
touch the production alias) but it consumes build minutes and runs legacy code on the branch. Options: accept it; or, before pushing, set an "Ignored Build
Step" / branch filter in that project (a settings change that needs its own approval).  Whether the repository is already connected to that project, and whether earlier pushes of this branch built there, was not checked (no repository or project settings were read).

## 4. The Vercel project for the Git preview
Create a **new** project (do not edit `quickforma`), import the same repository, then set:
| Setting | Value |
| --- | --- |
| Production branch | `astro-migration` (until cutover; afterwards the release branch) |
| Framework preset | Other (or Astro) |
| Install command | `npm ci` |
| Build command | `npm run astro:build` |
| Output directory | `dist-astro` |
| Node.js version | 24.x |
| Environment variables | none required (`ENV-INVENTORY.md`); never `VITE_SANITY_TOKEN` |
| Deployment protection | leave on (default) for the rehearsal |
| Config file | **`vercel.json` at the repository root is the legacy one** (SPA catch-all rewrite). A Git build reads that file. For the rehearsal put the candidate there on a dedicated throw-away branch: `git switch -c astro-preview astro-migration && cp astro/deploy/vercel.astro.json vercel.json` and push only that branch. This is a branch-only change; `main` and `astro-migration` keep the legacy file until the release commit decides |
Because the CLI preview already proved the candidate config, this rehearsal only has to add: install from lockfile, Sanity fetch, `astro build` duration and
memory on Vercel's machines, deployment completion, and the post-build hook (`_redirects` removed, sitemap swap with `ASTRO_SWAP_SITEMAP=1`).

## 5. Pass criteria (all must hold)
1. Build status Ready; build duration recorded (local measurement 70–100 s for 614 pages; limit 45 min); peak memory below the plan's build memory (the CLI deployment reported 8 GB / 2 vCPU for the throw-away project; confirm for the new project).
2. Log shows `[quickforma-postbuild] removed legacy _redirects` and, with the env var, the sitemap swap line; no `[seo] ... incompatible` lines other than the 10 known records; the `[encyclopedia]` summary shows 0 excluded and the expected warning list.
3. `node scripts/verify_preview.mjs https://<git-preview-url>` 100% (use the protection bypass header, `VERCEL_BYPASS_SECRET`).
4. `node scripts/astro_sitemap_diff.mjs` equivalent on the deployed `/sitemap.xml`: index plus child sitemaps resolve, URL count equals the local build.
5. A second build from the same commit is byte-identical in `/build-manifest.json` (deterministic).
6. Result is written into the Stage 80–90 report with the log link.

## 6. Not part of this rehearsal
Domain changes, DNS, production environment variables, the deploy-hook workflow, Sanity token changes.

## 7. Clean-room rehearsal already done locally (commit `19f9410`, Node 24.18, npm 11, macOS laptop)
`git archive HEAD` into an empty folder, then `npm ci` and `CI=1 NODE_ENV=production npm run astro:build`:
| Measure | Result |
| --- | --- |
| Install from lockfile | 1,495 packages, 84 s, exit 0 |
| Build | 614 pages, 80 s in Astro (89 s wall), peak memory 2.2 GB, exit 0 |
| Output | 511 tool pages, `_redirects` removed, `/build-manifest.json` byte-identical to the build from the working tree |
| Warnings | the 10 known `[seo]` record warnings only; npm 11 prints "6 packages have install scripts not yet covered by allowScripts" (esbuild, sharp, fsevents); the build succeeded anyway, but Vercel's npm version may behave differently, so check the Vercel install log |
This proves the committed files are self-sufficient (no reliance on untracked or generated local files). It does not prove Vercel's machine, network or limits.
