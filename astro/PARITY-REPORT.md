# Vite to Astro parity report (2026-11-29)

Method: the legacy site was built from `origin/main` (`86c831d`) and its sitemap regenerated with the production script (565 URLs). Every URL was loaded in a real browser on both the legacy build and the Astro build; title, meta description, canonical, robots, Open Graph tags, first `<h1>`, JSON-LD types and language were compared. Third-party hosts (analytics, fonts, Sanity) were blocked in the sandbox.

| Result | Count |
| --- | --- |
| URLs compared | 565, 0 errors |
| Legacy URLs with a real Astro page | 565 (`/tools/science` and `/tools/developers` are real pages again, canonical to `/science` and `/developers`) |
| Tool pages (511) with identical title, description and canonical | 509 |
| Tool pages whose description differs | 2: `salary-hourly-converter`, `debt-snowball-avalanche-calculator` (the legacy description was out of the 70-160 character range; Astro uses the in-bounds record text) |
| Home and `/mind` titles and descriptions | kept identical to the legacy values |
| `/privacy`, `/terms`, `/about`, `/contact` | description now specific; legacy used the generic site description |
| Pages with a canonical tag | legacy: tool pages only; Astro: all 565 (54 added) |
| Pages with exactly one `<h1>` | Astro 565; legacy tool pages had none |
| `noindex` among the 565 | 0 |
| Encyclopedia (43 URLs) | not comparable in the sandbox (Sanity blocked, legacy fell back to defaults); Astro values come from the Sanity records |

Not part of the 565 and unchanged for crawlers: 520 bare-slug URLs redirect (301) to `/tools/<id>`, `/mind?game=<id>` redirects to `/mind/<id>`, `/developer` and `/blog` redirect as before.

# Release branch preview (`release/astro-main` at `c02a725`, project `quickforma-astro-git`)
Git build Ready in 2 m 5 s; log: 43 Sanity documents, sitemap 565 URLs (guard OK), 616 pages. `verify_preview.mjs`: 616/616. Googlebot and Bingbot user agents: 200 on 7 sampled URLs each. Deployed sitemap: 565 URLs. Local gates on the same commit: tsc clean, vitest 523 passed / 9 skipped / 0 failed, `verify_tool_templates` 511/511, numeric browser verification all pass, real-typing scan 511/511 tools (0 sticking, 46 without inputs). Temporary bypass secret created, kept private, revoked (0 remain).
