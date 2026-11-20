# Preview deployment runbook (not executed yet)

Goal: test the real Vercel behaviour of `astro/deploy/vercel.astro.json` (301s, `/mind?game=` rule, Studio deep links, real 404, headers)
WITHOUT touching the production project, `vercel.json` or DNS.

## Recommended: separate throw-away Vercel project + CLI deploy of the local build (no push, no Git integration)
1. Owner logs in locally: `npx vercel@latest login` (interactive; credentials never shared with Claude).
2. Create a NEW project, not the production one: `npx vercel@latest link` -> "Set up new project" -> name `quickforma-astro-preview`.
   Production settings are not read or changed. Turn on Vercel Authentication (default for previews) so the preview is not public.
3. Build locally with the Astro output and the candidate config (flag names to be confirmed with `npx vercel build --help`):
   `npm run astro:build` then `npx vercel build --local-config astro/deploy/vercel.astro.json` (or deploy the prebuilt `dist-astro`
   as a static project with that config copied to its root as `vercel.json` in a temporary folder).
4. `npx vercel deploy --prebuilt` -> prints the preview URL.
5. `node scripts/verify_preview.mjs https://<preview-url>` (read-only; if Vercel Authentication blocks it, use the project's
   "Protection Bypass for Automation" token via a header, or temporarily disable protection for this throw-away project only).
6. Delete the preview project when done.

## Alternative: push the branch and use Git integration
Needs push approval and a Vercel project whose build command is `npm run astro:build`, output `dist-astro`, and a `vercel.json` change on the
branch (the current one has the SPA catch-all). That edits the protected file, so it is a cutover rehearsal, not a no-touch test.

## What the verifier checks
520 redirects (status 301 + exact Location), game query rule (and whether the query string is carried over), Studio deep links, real 404,
trailing-slash redirect, canonical/h1 on key pages, immutable asset caching, sw.js no-cache, sitemap reachable, `x-robots-tag` on the preview.
