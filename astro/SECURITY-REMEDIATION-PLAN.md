# Sanity token exposure: findings and exact remediation plan (Stage 80–90)

No credential value appears in this document, in the repository or in any log. Nothing was changed in Vercel or Sanity. Every step below that changes a setting needs separate approval and is performed by the owner (or a person the owner authorizes).

## 1. Findings
| # | Finding | Evidence (read-only) |
| --- | --- | --- |
| 1 | **The live production site publishes a Sanity token to every visitor.** The main JavaScript bundle of www.quickforma.com contains one 180-character, Sanity-token-shaped literal, placed right after the `VITE_SANITY_API_VERSION` default. | Fetched the public bundle and matched the pattern `sk` + 40 or more characters: 1 hit, length 180. The value was not printed or stored. |
| 2 | Cause: `src/lib/sanity.ts` reads `import.meta.env.VITE_SANITY_TOKEN`. In a Vite build every `VITE_` variable is copied into client code at build time. The variable is set in the existing Vercel project for the **preview and production** scopes. | `src/lib/sanity.ts`; variable names and scopes read from the project (values not read). |
| 3 | The token is **not** in the repository or its git history. | Pattern scan (`sk` + 100 or more characters) over all revisions of all branches and the working tree: 0 hits. The shorter-pattern hits in `package-lock.json` are package integrity hashes. |
| 4 | Every preview build of `astro-migration` in the existing project also embeds it (preview scope). Preview URLs are behind Vercel login, so exposure there is limited to people with project access. | deployments `c485b21`, `44dd82f`; deployment protection setting. |
| 5 | What the legacy code does with the token: one client (`sanityClient`) imported only by `src/components/seo/ToolSeoWrapper.tsx`; **no write calls** (`create`, `patch`, `delete`, `mutate`) exist in `src/`. The sitemap script `scripts/generate-sitemap.js` adds an `Authorization` header only if the variable exists and excludes drafts. | grep over `src/` and `scripts/`. |
| 6 | **The dataset is publicly readable without any token** (22 articles and 21 categories returned unauthenticated, drafts not visible). So the token is not needed for any read the site does. | Stage 40–50 verification; sitemap built with and without it gives the same 565 URLs (live sitemap equals `public/sitemap.xml`). |
| 7 | **Unknown, owner must check: what the token is allowed to do.** A token with only the Viewer role can read content; an Editor or higher token can modify or delete it. I did not use the credential to find out. | Sanity Manage → project → API → Tokens (role column). |
| 8 | The credential was served publicly for as long as the current deployment has been live, and may exist in search engine caches, web archives or third-party scrapers. **Removing it from the site does not neutralize copies; only revoking does.** | reasoning |

## 2. The existing production application versus the new Astro build
| | Existing production application (Vite) | New Astro build |
| --- | --- | --- |
| Token in the public JavaScript | **Yes** (finding 1) | **No** |
| Why | `VITE_` variables are inlined into the client bundle | Astro exposes only `PUBLIC_` variables to client code; the shared code reads `import.meta.env.VITE_SANITY_TOKEN`, which is undefined in an Astro build |
| Evidence | live bundle scan | **Canary test:** built with `VITE_SANITY_TOKEN=CANARY...` set, then searched the whole output folder, the build log and the Encyclopedia cache for the canary: 0 hits. A second canary on `SANITY_READ_TOKEN` was rejected by Sanity (HTTP 401), proving that variable is used server-side only, fails the build instead of shipping a bad site, and is not echoed in the log. |
| Needs a token to build | no (public dataset) | no |
| Studio | uses the editor's own Sanity login | the same Studio code; no token |
| Optional server-side token | n/a | `SANITY_READ_TOKEN` (not required; never exposed) |
Consequence: the migration does not by itself fix the exposure, and delaying cutover does not make it worse or better; the credential stays public as long as the legacy site is live. **It should be fixed first, independently of the migration.**

## 3. Remediation sequence (safe for the current site)
Why order matters: revoking first would make the legacy site's own requests fail with HTTP 401 (a revoked token sent in a header is rejected even for public data), breaking the related-guides feature of `ToolSeoWrapper`. Removing the variable first and redeploying stops the site from sending and publishing it; then revocation is harmless.
| Step | Action | Who | Verify |
| --- | --- | --- | --- |
| 0 | In Sanity Manage → API → Tokens, note the token's role and creation date. If the role can write, also review the dataset history for unexpected edits (Sanity "History" in Studio for each document type, and the project's audit log if available). | owner | written note, no value copied anywhere |
| 1 | Confirm public reads work without a token (already true; re-run the one-line unauthenticated query in `CUTOVER-RUNBOOK.md` section 6). | Claude (read-only) | HTTP 200 and a count |
| 2 | In the existing Vercel project, remove `VITE_SANITY_TOKEN` from **both Production and Preview** scopes. Leave the other three `VITE_SANITY_*` variables. | owner | variable list shows names only |
| 3 | **Redeploy production** from `main` with "use existing build cache" off, so a new bundle is built without the token. This is a production deployment of unchanged code; it needs explicit approval and a time window. Rollback = the previous deployment, as rehearsed. | owner, Claude assists verification | repeat the bundle scan on the new main bundle: 0 token-shaped literals; sitemap still 565 URLs; the tool pages and Encyclopedia pages still load; `ToolSeoWrapper` still shows related guides |
| 4 | Revoke the token in Sanity Manage → API → Tokens. | owner | any request with the old token returns 401; the site still works (it no longer sends one) |
| 5 | Optional hygiene: delete the preview deployments built before step 3 that contain the token (`c485b21`, `44dd82f`), or leave them (revoked tokens are inert). | owner | |
| 6 | After the Astro cutover, nothing further is needed. If a server-side read token is ever wanted, create a new Viewer token, store it only as `SANITY_READ_TOKEN` (server-side), never with a `VITE_` or `PUBLIC_` prefix. | owner | canary test still passes |

## 4. Residual risks and notes
- If the token had write scope, content could have been modified by anyone who found it. Step 0 decides how seriously to treat that.
- A rotated replacement token is **not** needed: the dataset is public and Astro does not use one.
- `GEMINI_API_KEY` is a production-scope variable without the `VITE_` prefix, so the Vite build should not inline it. A scan of the live **main bundle** for Google-key, OpenAI-style, GitHub, AWS and bearer-token shapes found 0 hits. The lazily loaded chunks were **not** scanned (my chunk-path extraction returned nothing), so this is partial evidence.
- Vercel "sensitive" variable type hides a value in the dashboard but does **not** prevent a `VITE_` value from being compiled into the bundle.
- The local scratch folder used for the throw-away preview project holds a short-lived Vercel OIDC token file (`.env.local`) outside the repository; delete the folder when the preview project is deleted.
