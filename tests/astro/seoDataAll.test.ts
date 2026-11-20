import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getToolSeoDataWithFallback, getGeneratedGameSeoData } from '../../src/engine/content/contentLoader';

const root = process.cwd();
const tools = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/tool-registry.generated.json'), 'utf8')).tools as { id: string }[];
const games = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/game-registry.generated.json'), 'utf8')).games as { id: string }[];

/**
 * KNOWN DEFECT (content records, not the migration): these 10 generator records use an older layout
 * (sampleDocument.sectionsOrClauses / metadata; no keyIncludedSections or complianceNotice.limitations), so the
 * CIS adapter throws. The Astro build degrades them to the generic fallback (astro/registry/seo.ts).
 * When the records are regenerated, remove ids from this list; the test fails if the list is stale or grows.
 */
const KNOWN_ADAPTER_FAILURES = [
  'invoice-generator', 'receipt-generator', 'bill-of-sale-generator', 'freelance-contract-generator', 'meeting-minutes-generator',
  'rent-receipt-generator', 'promissory-note-generator', 'bill-of-lading-generator', 'lorem-ipsum-generator', 'purchase-order-generator',
].sort();

describe('SEO content resolves for every tool and game (the loader must never throw)', () => {
  it('getToolSeoDataWithFallback works for all 511 tools except the 10 known-incompatible records', () => {
    const failures: string[] = [];
    for (const t of tools) {
      try {
        const d = getToolSeoDataWithFallback(t.id);
        if (!d || !d.overview) failures.push(`${t.id}: no overview`);
      } catch (e: any) { failures.push(`${t.id}: ${String(e.message).slice(0, 100)}`); }
    }
    expect(failures.map((f) => f.split(':')[0]).sort()).toEqual(KNOWN_ADAPTER_FAILURES);
  });

  it('getGeneratedGameSeoData works for all 32 games', () => {
    const failures: string[] = [];
    for (const g of games) {
      try { getGeneratedGameSeoData(g.id); } catch (e: any) { failures.push(`${g.id}: ${String(e.message).slice(0, 100)}`); }
    }
    expect(failures).toEqual([]);
  });
});
