import { describe, it, expect, vi, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const rd = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/content-readiness.generated.json'), 'utf8'));
const TIERS = new Set(['ready', 'ready-fix-meta', 'hold-generic', 'hold-broken', 'hold-mock']);
const locs = (f: string) => [...fs.readFileSync(path.join(root, f), 'utf8').matchAll(/<loc>https:\/\/www\.quickforma\.com([^<]*)<\/loc>/g)].map((m) => m[1]);

describe('content readiness classification', () => {
  it('classifies all 478 tools and 32 games with a known tier', () => {
    expect(rd.tools).toHaveLength(478);
    expect(rd.games).toHaveLength(32);
    for (const r of [...rd.tools, ...rd.games]) expect(TIERS.has(r.tier), `${r.id}: ${r.tier}`).toBe(true);
  });

  it('every held page has at least one stated reason, and ready pages have none except metadata', () => {
    for (const r of rd.tools) {
      if (r.tier.startsWith('hold')) expect(r.reasons.length, r.id).toBeGreaterThan(0);
      if (r.tier === 'ready') expect(r.reasons, r.id).toEqual([]);
    }
  });

  it('no generic-template page is ever classified ready', () => {
    for (const r of rd.tools.filter((t: any) => t.source === 'generic')) expect(r.tier, r.id).toBe('hold-generic');
  });

  it('no record is hold-broken: the ten generator records that the adapter could not read were repaired on 2026-11-30', () => {
    expect(rd.tools.filter((t: any) => t.tier === 'hold-broken').map((t: any) => t.id)).toEqual([]);
    for (const id of ['bill-of-lading-generator', 'bill-of-sale-generator', 'freelance-contract-generator', 'invoice-generator', 'lorem-ipsum-generator', 'meeting-minutes-generator', 'promissory-note-generator', 'purchase-order-generator', 'receipt-generator', 'rent-receipt-generator']) {
      expect(['ready', 'ready-fix-meta'], id).toContain(rd.tools.find((t: any) => t.id === id).tier);
    }
  });

  it('committed artifacts are up to date with the content (regenerate with: npx vite-node scripts/astro_content_readiness.ts)', () => {
    const out = execFileSync('npx', ['--no-install', 'vite-node', 'scripts/astro_content_readiness.ts', '--check'], { cwd: root, encoding: 'utf8' });
    expect(out).toContain('up to date');
  }, 120000);

  it('the gated sitemap candidate lists no held page and every ready page; the full candidate lists all pages', () => {
    const gated = new Set(locs('astro/registry/sitemap-candidate-gated.generated.xml'));
    const all = new Set(locs('astro/registry/sitemap-candidate-all.generated.xml'));
    for (const r of rd.tools) {
      expect(all.has(`/tools/${r.id}`), r.id).toBe(true);
      expect(gated.has(`/tools/${r.id}`), r.id).toBe(!r.tier.startsWith('hold'));
    }
    expect(all.size).toBe(1 + 7 + 4 + 1 + 478 + 32);
    expect([...gated].some((u) => u.includes('/tools/science') || u.includes('/tools/developers'))).toBe(false);
  });
});

describe('index gate behaviour', () => {
  afterEach(() => { delete process.env.ASTRO_INDEX_GATE; vi.resetModules(); });

  it('report mode (default): no page gets a robots meta', async () => {
    vi.resetModules();
    const g = await import('../../astro/registry/readiness');
    expect(g.GATE_MODE).toBe('report');
    for (const r of rd.tools) expect(g.robotsFor('tool', r.id), r.id).toBeUndefined();
  });

  it('enforce mode: held pages are noindex,follow and ready pages are untouched', async () => {
    process.env.ASTRO_INDEX_GATE = 'enforce';
    vi.resetModules();
    const g = await import('../../astro/registry/readiness');
    expect(g.GATE_MODE).toBe('enforce');
    for (const r of rd.tools) expect(g.robotsFor('tool', r.id), r.id).toBe(r.tier.startsWith('hold') ? 'noindex, follow' : undefined);
    for (const r of rd.games) expect(g.robotsFor('game', r.id), r.id).toBeUndefined();
  });

  it('every metadata override targets a real tool, is within the length bounds and carries no claim of legal force or exactness', () => {
    const ov = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/meta-overrides.json'), 'utf8')) as Record<string, { title: string; description: string }>;
    const ids = new Set(rd.tools.map((t: any) => t.id));
    const seen = new Map<string, string>();
    for (const [id, m] of Object.entries(ov)) {
      expect(ids.has(id), id).toBe(true);
      expect(m.title.length, id + ' title').toBeGreaterThanOrEqual(20); expect(m.title.length, id + ' title').toBeLessThanOrEqual(70);
      expect(m.description.length, id + ' description').toBeGreaterThanOrEqual(70); expect(m.description.length, id + ' description').toBeLessThanOrEqual(160);
      expect(m.description, id).not.toMatch(/legally binding|\bexact\b|guarantee/i);
      expect(seen.has(m.description), `${id} duplicates the description of ${seen.get(m.description)}`).toBe(false); seen.set(m.description, id);
    }
  });
});
