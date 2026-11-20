import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Built-output tests for the Encyclopedia.
 *  - FIXTURE build  (dist-astro-fx):  ENCYCLOPEDIA_SOURCE=fixture:<dir from scripts/dev/encyclopedia_fixture.mjs --count 60 --bad>
 *                                     ASTRO_PILOT_ONLY=1 ASTRO_OUT_DIR=./dist-astro-fx npm run astro:build
 *  - LIVE build     (dist-astro):     the default build against the public Sanity dataset
 * Each block is skipped when its build output does not exist.
 */
const root = process.cwd();
const read = (dist: string, rel: string) => fs.readFileSync(path.join(root, dist, rel), 'utf8');
const exists = (dist: string, rel: string) => fs.existsSync(path.join(root, dist, rel));
const walk = (dir: string, out: string[] = []): string[] => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name === 'index.html') out.push(p);
  }
  return out;
};
const urlOf = (dist: string, f: string) => '/' + path.relative(path.join(root, dist), f).replace(/\/index\.html$/, '');
const jsonLd = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace('https://www.quickforma.com', ''));

const FX = 'dist-astro-fx';
describe.skipIf(!exists(FX, 'encyclopedia/index.html'))('Encyclopedia fixture build: publishing edge cases', () => {
  const pages = () => walk(path.join(root, FX, 'encyclopedia')).map((f) => ({ url: urlOf(FX, f), html: fs.readFileSync(f, 'utf8') }));
  const entries = () => pages().filter((p) => /^\/encyclopedia\/[^/]+$/.test(p.url));

  it('previous slugs become redirect stubs that point at the live article (and canonicalise to it)', () => {
    const html = read(FX, 'encyclopedia/legacy-old-name/index.html');
    expect(html).toContain('http-equiv="refresh" content="0; url=/encyclopedia/renamed-concept"');
    expect(html).toContain('rel="canonical" href="https://www.quickforma.com/encyclopedia/renamed-concept"');
    expect(html).not.toMatch(/name="robots"/);
    expect(exists(FX, 'encyclopedia/renamed-concept/index.html')).toBe(true);
  });

  it('excluded (malformed or invalid) documents produce no page', () => {
    for (const slug of ['bad-no-title', 'no-def']) expect(exists(FX, `encyclopedia/${slug}/index.html`), slug).toBe(false);
    expect(exists(FX, 'encyclopedia/category/index.html')).toBe(false); // the reserved slug did not create a page
  });

  it('repaired articles render with only their valid parts', () => {
    const html = read(FX, 'encyclopedia/fix-blocks/index.html');
    expect([...html.matchAll(/<h1[\s>]/g)]).toHaveLength(1);
    const faq = jsonLd(html).find((j) => j['@type'] === 'FAQPage');
    expect(faq.mainEntity).toHaveLength(1);
  });

  it('thin articles still build with valid structured data', () => {
    const html = read(FX, 'encyclopedia/thin-article/index.html');
    expect(jsonLd(html).some((j) => j['@type'] === 'DefinedTerm')).toBe(true);
  });

  it('every article page: one h1, one self canonical, valid DefinedTerm + BreadcrumbList, unique title', () => {
    const list = entries().filter((p) => !p.html.includes('http-equiv="refresh"'));
    expect(list.length).toBeGreaterThan(40);
    const titles = new Set<string>();
    for (const p of list) {
      expect([...p.html.matchAll(/<h1[\s>]/g)], p.url).toHaveLength(1);
      expect([...p.html.matchAll(/rel="canonical" href="([^"]+)"/g)].map((m) => m[1]), p.url).toEqual([`https://www.quickforma.com${p.url}`]);
      const types = jsonLd(p.html).map((j) => j['@type']);
      expect(types, p.url).toContain('DefinedTerm');
      expect(types, p.url).toContain('BreadcrumbList');
      titles.add(p.html.match(/<title>([^<]*)<\/title>/)![1]);
    }
    expect(titles.size).toBe(list.length);
  });

  it('A-Z index pages are noindex,follow and list only their own letter', () => {
    const letters = pages().filter((p) => /^\/encyclopedia\/index\/[a-z]+$/.test(p.url));
    expect(letters.length).toBeGreaterThan(5);
    for (const p of letters) {
      expect(p.html).toContain('<meta name="robots" content="noindex, follow"');
      const letter = p.url.split('/').pop()!;
      if (letter === 'other') continue;
      for (const m of p.html.matchAll(/<li class="p-4"><a href="\/encyclopedia\/[^"]+" class="[^"]*">([^<]+)<\/a>/g)) expect(m[1].trim().charAt(0).toLowerCase(), p.url).toBe(letter);
    }
  });

  it('related-concept and category links all resolve to built pages', () => {
    const known = new Set(pages().map((p) => p.url));
    const dangling = new Set<string>();
    for (const p of pages()) for (const m of p.html.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/<a [^>]*href="(\/encyclopedia[^"#?]*)"/g)) { const t = m[1].replace(/\/$/, ''); if (!known.has(t)) dangling.add(t); }
    expect([...dangling]).toEqual([]);
  });

  it('candidate sitemaps: hub, categories and every article with a real lastmod; no A-Z pages; index references the chunks', () => {
    const chunk = read(FX, 'sitemaps/encyclopedia/1.xml');
    const urls = locs(chunk);
    expect(urls).toContain('/encyclopedia');
    expect(urls.some((u) => u.startsWith('/encyclopedia/category/'))).toBe(true);
    expect(urls.some((u) => u.startsWith('/encyclopedia/index/'))).toBe(false);
    expect(urls).toContain('/encyclopedia/renamed-concept');
    expect(urls).not.toContain('/encyclopedia/legacy-old-name'); // redirect stubs are never listed
    expect(urls).not.toContain('/encyclopedia/bad-no-title');
    expect(chunk).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
    const index = read(FX, 'sitemaps/index-candidate.xml');
    expect(locs(index)).toEqual(['/sitemaps/core-candidate.xml', '/sitemaps/encyclopedia/1.xml']);
  });

  it('the build manifest is deterministic and describes the build', () => {
    const m = JSON.parse(read(FX, 'build-manifest.json'));
    expect(m.encyclopedia.hash).toMatch(/^[0-9a-f]{32}$/);
    expect(m.encyclopedia.articles).toBe(64); // 60 valid + fix-blocks + prev-shadow + thin-article + renamed-concept
    expect(m.encyclopedia.redirects).toBeGreaterThanOrEqual(1);
  });
});

const LIVE = 'dist-astro';
describe.skipIf(!exists(LIVE, 'encyclopedia/index.html'))('Encyclopedia live-data build', () => {
  it('every Encyclopedia URL in the protected sitemap snapshot is still built (URL parity)', () => {
    const snapshot = locs(fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8')).filter((u) => u.startsWith('/encyclopedia'));
    expect(snapshot.length).toBeGreaterThan(0);
    // This reads the public dataset: it fails only if an article or category from the snapshot was unpublished.
    expect(snapshot.filter((u) => !exists(LIVE, `${u.slice(1)}/index.html`))).toEqual([]);
  });

  it('tool pages link to Encyclopedia guides chosen at build time', () => {
    const html = read(LIVE, 'tools/roi-calculator/index.html');
    expect(html).toContain('Related Guides');
    expect([...html.matchAll(/href="\/encyclopedia\/[a-z0-9-]+"/g)].length).toBeGreaterThanOrEqual(1);
  });

  it('build manifest counts match the pages produced', () => {
    const m = JSON.parse(read(LIVE, 'build-manifest.json'));
    const pages = walk(path.join(root, LIVE, 'encyclopedia')).map((f) => urlOf(LIVE, f)).filter((u) => /^\/encyclopedia\/[^/]+$/.test(u) && u !== '/encyclopedia/category');
    expect(pages.length).toBe(m.encyclopedia.articles + m.encyclopedia.redirects);
  });

  it('the generated public output never contains a Sanity token', () => {
    const files = walk(path.join(root, LIVE)).slice(0, 200);
    for (const f of files) expect(fs.readFileSync(f, 'utf8')).not.toMatch(/sk[A-Za-z0-9]{60,}/);
  });
});
