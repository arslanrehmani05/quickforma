# CLAUDE.md — Quick Reference & Development Guidelines

> See [AGENTS.md](./AGENTS.md) for full project specs, zero-API cost architecture, directory layout, frozen v2.0 page standards, content ownership rules, and tool expansion guidelines.
> See [STRATEGY.md](./STRATEGY.md) for monetization strategy, 90-day execution plan, AdSense checklist, RPM math, and traffic growth playbooks.
> See [BRAND_LEGAL_PLAYBOOK.md](./BRAND_LEGAL_PLAYBOOK.md) for QuickForma verified legal clearance records and due diligence proofs.
> **Before any advertising work** (AdSense, Mediavine, ads.txt, ad slots, privacy ad text) read [astro/ads/PLAYBOOK.md](./astro/ads/PLAYBOOK.md) and update its status and log afterwards.

## Quick Reference Commands

The site runs on **Astro 5 + React islands** (live since 2026-11-29). Vercel builds `main` using the settings in the Vercel project (framework Astro) plus the routing rules in `vercel.json`.

- **Development server**: `npm run astro:dev` (regenerates the tool registry, then `astro dev`)
- **Production build (what Vercel runs)**: `npm run build:sitemap && node scripts/check-sitemap.mjs && npm run astro:build`, output `dist-astro`
- **Tests / types**: `npx vitest run`, `npx tsc --noEmit`
- **Template audit**: `npm run verify`
- See `astro/MIGRATION-CLOSEOUT.md` for the final state, rollback and the post-migration backlog.

## Content Ownership Division
- **Agent Ownership (On-Page pSEO)**: The AI agent manages 100% of On-Page pSEO content in `src/data/sampleToolSeoData.ts`.
- **User Ownership (Sanity CMS)**: User writes SEMrush-researched long-form blog guides in Sanity CMS.
- **Automatic Sync Rule**: Whenever any tool widget is modified or refined, the agent MUST automatically update worked examples, formulas, step-by-step instructions, and FAQs in `sampleToolSeoData.ts`.
