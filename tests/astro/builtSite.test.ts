import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Site-wide contract on the BUILT static HTML (dist-astro). Skipped until `npm run astro:build` has been run.
 * Covers every generated page: tools, games, hubs, legal, home, Mind hub.
 */
const dist = path.join(process.cwd(), 'dist-astro');
const built = fs.existsSync(path.join(dist, 'index.html'));

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== '_astro' && e.name !== 'chunks') walk(p, out); }
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const urlOf = (file: string) => {
  const rel = path.relative(dist, file);
  if (rel === 'index.html') return '/';
  return '/' + rel.replace(/\/index\.html$/, '').replace(/\.html$/, '');
};
const NOT_INDEXED = new Set(['/404', '/studio', '/offline']); // /offline is the service worker's offline fallback: not indexable, not linked
// Live pages on the Vite site (and in its sitemap) that stay real pages here; same content as the hub, canonical points at the hub.
const ALIASES = new Map([['/tools/science', '/science'], ['/tools/developers', '/developers']]);
const stripScripts = (html: string) => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');

// In CI the build must exist: a missing dist-astro must fail, not skip the whole site contract.
describe.skipIf(!built && !process.env.CI)('Built site: every page meets the SEO contract', () => {
  const files = built ? walk(dist) : [];
  const pages = files.map((f) => ({ url: urlOf(f), html: fs.readFileSync(f, 'utf8') }));
  const indexable = pages.filter((p) => !NOT_INDEXED.has(p.url));

  it('has the expected page counts', () => {
    expect(pages.filter((p) => p.url.startsWith('/tools/') && !ALIASES.has(p.url))).toHaveLength(478);
    for (const a of ALIASES.keys()) expect(pages.some((p) => p.url === a), a).toBe(true);
    expect(pages.filter((p) => /^\/mind\/[^/]+$/.test(p.url))).toHaveLength(32);
    expect(pages.some((p) => p.url === '/mind')).toBe(true);
    for (const hub of ['business', 'ecommerce', 'marketing', 'operations', 'students', 'science', 'developers', 'privacy', 'terms', 'about', 'contact']) {
      expect(pages.some((p) => p.url === `/${hub}`), hub).toBe(true);
    }
  });

  it('every indexable page has a title, a description and exactly one self-referencing canonical', () => {
    for (const p of indexable) {
      expect(p.html, p.url).toMatch(/<title>[^<]{5,}<\/title>/);
      expect(p.html, p.url).toMatch(/<meta name="description" content="[^"]{20,}"/);
      const canon = [...p.html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
      const own = ALIASES.get(p.url) ?? p.url;
      expect(canon, p.url).toEqual([own === '/' ? 'https://www.quickforma.com' : `https://www.quickforma.com${own}`]);
    }
  });

  it('every indexable page has exactly one <h1>', () => {
    const bad = indexable.filter((p) => [...p.html.matchAll(/<h1[\s>]/g)].length !== 1).map((p) => p.url);
    expect(bad).toEqual([]);
  });

  it('titles and descriptions are unique across tool, game, hub and legal pages (Encyclopedia duplicates are editorial data and are reported by the build, see astro/PUBLISHING.md)', () => {
    const titles = new Map<string, string[]>(); const descs = new Map<string, string[]>();
    for (const p of indexable.filter((x) => !x.url.startsWith('/encyclopedia') && !ALIASES.has(x.url))) {
      const t = p.html.match(/<title>([^<]*)<\/title>/)![1]; const d = p.html.match(/<meta name="description" content="([^"]*)"/)![1];
      titles.set(t, [...(titles.get(t) ?? []), p.url]); descs.set(d, [...(descs.get(d) ?? []), p.url]);
    }
    expect([...titles.entries()].filter(([, v]) => v.length > 1)).toEqual([]);
    expect([...descs.entries()].filter(([, v]) => v.length > 1)).toEqual([]);
  });

  it('all JSON-LD blocks parse as JSON (raw, as a browser sees them)', () => {
    const bad: string[] = [];
    for (const p of pages) for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try { JSON.parse(m[1]); } catch { bad.push(p.url); }
    }
    expect(bad).toEqual([]);
  });

  it('robots meta: the 404 page is noindex; /studio is noindex,nofollow,noarchive; A-Z index pages are noindex,follow; with the default gate mode (report) no other page has one', () => {
    for (const p of pages) {
      const robots = /<meta name="robots" content="([^"]*)"/.exec(p.html)?.[1];
      const expected = p.url === '/404' || p.url === '/offline' ? 'noindex' : p.url === '/studio' ? 'noindex, nofollow, noarchive' : p.url.startsWith('/encyclopedia/index/') ? 'noindex, follow' : undefined;
      expect(robots, p.url).toBe(expected);
    }
  });

  it('internal links resolve to built pages', () => {
    const known = new Set(pages.map((p) => p.url));
    const ALLOWED_MISSING = new Set<string>();
    const dangling = new Map<string, number>();
    for (const p of pages) {
      for (const m of stripScripts(p.html.slice(p.html.indexOf('<body'))).matchAll(/<a [^>]*href="([^"]+)"/g)) {
        const href = m[1];
        if (!href.startsWith('/') || href.startsWith('//')) continue;
        const target = (href.split(/[?#]/)[0] || '/').replace(/\/$/, '') || '/';
        if (known.has(target) || fs.existsSync(path.join(dist, target))) continue;
        if (ALLOWED_MISSING.has(target)) continue;
        dangling.set(target, (dangling.get(target) ?? 0) + 1);
      }
    }
    expect([...dangling.entries()]).toEqual([]);
  });

  it('navigation is made of real links: no <button> in header or footer', () => {
    for (const url of ['/', '/business', '/mind', '/tools/roi-calculator']) {
      const html = pages.find((p) => p.url === url)!.html;
      expect(html.match(/<header[\s\S]*?<\/header>/)![0]).not.toContain('<button');
      expect(html.match(/<footer[\s\S]*?<\/footer>/)![0]).not.toContain('<button');
    }
  });

  it('internal linking: no orphan pages; every tool has 5+ inbound links and 6+ outbound tool links; every game 3+ inbound', () => {
    const inbound = new Map<string, Set<string>>();
    const outTools = new Map<string, number>();
    for (const p of pages) {
      const targets = new Set<string>();
      for (const m of stripScripts(p.html.slice(p.html.indexOf('<body'))).matchAll(/<a [^>]*href="([^"#?]+)/g)) {
        const t = (m[1].replace(/\/$/, '') || '/');
        if (t.startsWith('/') && t !== p.url) targets.add(t);
      }
      for (const t of targets) inbound.set(t, (inbound.get(t) ?? new Set()).add(p.url));
      outTools.set(p.url, [...targets].filter((t) => t.startsWith('/tools/')).length);
    }
    const weakTools = pages.filter((p) => p.url.startsWith('/tools/') && !ALIASES.has(p.url) && ((inbound.get(p.url)?.size ?? 0) < 5 || (outTools.get(p.url) ?? 0) < 6)).map((p) => p.url);
    expect(weakTools).toEqual([]);
    const weakGames = pages.filter((p) => /^\/mind\/[^/]+$/.test(p.url) && (inbound.get(p.url)?.size ?? 0) < 3).map((p) => p.url);
    expect(weakGames).toEqual([]);
  });

  it('homepage links to all 478 tools', () => {
    const home = pages.find((p) => p.url === '/')!.html;
    const links = new Set([...home.matchAll(/href="\/tools\/([a-z0-9-]+)"/g)].map((m) => m[1]));
    expect(links.size).toBe(478);
  });
});
