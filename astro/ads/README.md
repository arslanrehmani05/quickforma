# Ads

Everything about advertising lives in this folder. **Read [PLAYBOOK.md](PLAYBOOK.md) before changing anything.**

| File | What it does |
|---|---|
| `config.ts` | The only file to edit: publisher ID and the three ad unit IDs. Empty = ads off. |
| `AdSlot.astro` | One ad space with a reserved height, so the page does not jump. |
| `AdLoader.astro` | Loads Google's script after the page has loaded. |
| `PLAYBOOK.md` | Current status, switching ads on, removing them, moving to another network, speed checks. |
