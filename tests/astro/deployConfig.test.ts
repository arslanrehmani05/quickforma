// Candidate Vercel configuration (astro/deploy/vercel.astro.json): never applied automatically, but it must be correct and safe at cutover.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'astro/deploy/vercel.astro.json'), 'utf8'));
const map = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/redirect-map.generated.json'), 'utf8')).redirects as { from: string; to: string }[];
const games = (JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/game-registry.generated.json'), 'utf8')).games as { id: string }[]).map((g) => g.id);
const dist = path.join(root, 'dist-astro');
const hasBuild = fs.existsSync(path.join(dist, 'index.html'));
const builtPath = (u: string) => path.join(dist, u, 'index.html');

describe('vercel.astro.json (candidate)', () => {
  it('uses 301 (not the 308 default), trailingSlash false, and stays under the 2,048 rule limit', () => {
    expect(cfg.trailingSlash).toBe(false);
    expect(cfg.redirects.length).toBeLessThan(2048);
    for (const r of cfg.redirects) expect(r.statusCode).toBe(301);
  });
  it('has no SPA catch-all rewrite (unknown URLs must 404)', () => {
    for (const r of cfg.rewrites) expect(r.source).not.toMatch(/^\/\(\.\*\)|^\/\(\(\?!/);
    expect(cfg.rewrites).toEqual([{ source: '/studio/:path+', destination: '/studio' }]);
  });
  it('contains every plain legacy redirect from the map, exactly once', () => {
    const plain = map.filter((r) => !r.from.includes('?'));
    for (const r of plain) expect(cfg.redirects.filter((c: any) => c.source === r.from && c.destination === r.to)).toHaveLength(1);
    const sources = cfg.redirects.map((c: any) => c.source + JSON.stringify(c.has ?? ''));
    expect(new Set(sources).size).toBe(sources.length);
  });
  it('maps /mind?game=<id> with one query-aware rule covering exactly the real games', () => {
    const q = cfg.redirects.filter((c: any) => c.has);
    expect(q).toHaveLength(1);
    expect(q[0].source).toBe('/mind');
    expect(q[0].has[0]).toMatchObject({ type: 'query', key: 'game' });
    const ids = /\(\?<game>(.+)\)/.exec(q[0].has[0].value)![1].split('|');
    expect(ids.sort()).toEqual([...games].sort());
    expect(q[0].destination).toBe('/mind/:game?game='); // trailing ?game= strips the passed-through parameter (verified on Vercel)
  });
  it('never redirects away a URL that the Astro build serves, and every destination exists', () => {
    if (!hasBuild) return;
    const exists = (u: string) => fs.existsSync(builtPath(u)) || fs.existsSync(path.join(dist, u + '.html')) || u === '/';
    for (const r of cfg.redirects) {
      if (r.has || /[:*(]/.test(r.source)) continue; // conditional/pattern rules are covered separately
      expect(exists(r.source), `${r.source} is a real page and would be shadowed by a redirect`).toBe(false);
      expect(exists(r.destination), `${r.source} -> ${r.destination} does not exist`).toBe(true);
    }
    for (const id of games) expect(exists('/mind/' + id)).toBe(true);
    expect(exists('/studio')).toBe(true);
  });
  it('every page gets the baseline security headers (no content sniffing, safe referrer policy, same-site framing only, unused browser features off)', () => {
    const rule = cfg.headers.find((x: any) => x.source === '/(.*)');
    expect(rule, 'site-wide header rule').toBeTruthy();
    const map = Object.fromEntries(rule.headers.map((x: any) => [x.key, x.value]));
    expect(map['X-Content-Type-Options']).toBe('nosniff');
    expect(map['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(map['X-Frame-Options']).toBe('SAMEORIGIN');
    for (const f of ['camera', 'microphone', 'geolocation', 'payment']) expect(map['Permissions-Policy']).toContain(`${f}=()`);
  });
  it('caches hashed assets immutably and never caches the service worker', () => {
    const h = (s: string) => cfg.headers.find((x: any) => x.source === s).headers;
    expect(h('/_astro/(.*)')[0].value).toContain('immutable');
    expect(h('/sw.js')[0].value).toContain('max-age=0');
  });
});

describe('build output hygiene', () => {
  it('the Netlify SPA catch-all _redirects file is not in the Astro output after the post-build step', () => {
    if (!hasBuild) return;
    // Output built before the integration existed may still contain it; the check is meaningful for current builds.
    const f = path.join(dist, '_redirects');
    if (fs.existsSync(f)) expect(fs.readFileSync(f, 'utf8')).not.toMatch(/\/\*\s+\/index\.html\s+200/);
  });
});

describe('redirect audit (scripts/audit_redirects.mjs)', () => {
  it('finds no duplicates, loops, chains, shadowed pages or dead destinations, and every legacy URL resolves in at most one hop', async () => {
    if (!hasBuild) return;
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync('node', [path.join(root, 'scripts/audit_redirects.mjs'), '--json'], { encoding: 'utf8' });
    const out = JSON.parse(r.stdout);
    expect(out.details, JSON.stringify(out.details?.slice(0, 5))).toEqual([]);
    expect(out).toMatchObject({ chains: 0, loops: 0, shadowed: 0, dead: 0, bad: 0 });
    expect(out.inventory).toBeGreaterThan(1000);
    expect(r.status).toBe(0);
  });
});
