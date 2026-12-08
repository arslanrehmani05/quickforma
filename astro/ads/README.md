# Ads

Everything about advertising lives in this folder.

| File | What it does |
|---|---|
| `config.ts` | The only file to edit: publisher ID and the three ad unit IDs. Empty = ads off. |
| `AdSlot.astro` | One ad space with a reserved height, so the page does not jump. |
| `AdLoader.astro` | Loads Google's script after the page has loaded. |

Pages only place a slot with one line, e.g. `<AdSlot name="belowTool" />`:
`astro/pages/tools/[id].astro`, `astro/components/ToolSeoSections.astro`, `astro/pages/mind/[game].astro`.

## Switching ads on (after AdSense approval)

1. Set `client` and the three slot IDs in `config.ts`.
2. Add `public/ads.txt` (it must stay in `public/` so it is served at quickforma.com/ads.txt).
3. In AdSense, publish the European consent message under Privacy & messaging, and keep Auto ads off.

## Switching ads off

Empty `client` in `config.ts`. No script loads and no slot renders.
