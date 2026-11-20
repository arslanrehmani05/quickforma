# QuickForma Astro site (migration in progress)

Static-first Astro site that will replace the legacy Vite SPA (`index.html`, `src/main.tsx`, `src/App.tsx`).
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
- Do NOT use `npm run build` for this site: it rewrites the protected `public/sitemap.xml`.

## Rules of this migration
Sanity Studio files, `public/sitemap.xml`, `vercel.json` and the content records are not modified here.
Tests: `tests/astro/` (registry, server-render of every tool and game, SEO data, built-site contract).
