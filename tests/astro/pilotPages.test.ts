import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/**
 * SEO contract for the pilot pages, evaluated on the BUILT static HTML (dist-astro).
 * Skipped when the Astro site has not been built yet (run `npm run astro:build` first).
 */
const dist = path.join(process.cwd(), 'dist-astro');
const built = fs.existsSync(path.join(dist, 'index.html'));
const pages: Record<string, string> = {
  '/': 'index.html',
  '/tools/freelance-hourly-rate-calculator': 'tools/freelance-hourly-rate-calculator/index.html',
  '/tools/roi-calculator': 'tools/roi-calculator/index.html',
  '/tools/sales-tax-calculator': 'tools/sales-tax-calculator/index.html',
  '/mind/math-sprint': 'mind/math-sprint/index.html',
};

describe.skipIf(!built && !process.env.CI)('Astro pilot pages: SEO contract in the initial HTML', () => {
  const html = (p: string) => fs.readFileSync(path.join(dist, pages[p]), 'utf8');
  for (const p of Object.keys(pages)) {
    it(`${p}: title, description, self-canonical, one h1, valid JSON-LD`, () => {
      const s = html(p);
      expect(s).toMatch(/<title>[^<]{10,}<\/title>/);
      expect(s).toMatch(/<meta name="description" content="[^"]{20,}"/);
      const canon = [...s.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
      expect(canon).toHaveLength(1);
      expect(canon[0]).toBe(p === '/' ? 'https://www.quickforma.com' : `https://www.quickforma.com${p}`);
      expect([...s.matchAll(/<h1[\s>]/g)]).toHaveLength(1);
      const blocks = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
      expect(blocks.length).toBeGreaterThan(0);
      for (const b of blocks) expect(() => JSON.parse(b.replace(/&quot;/g, '"').replace(/&amp;/g, '&'))).not.toThrow();
    });
  }

  it('tool pages: all FAQ answers are present in the HTML (not only the first)', () => {
    for (const p of ['/tools/freelance-hourly-rate-calculator', '/tools/roi-calculator', '/tools/sales-tax-calculator']) {
      const s = html(p);
      const blocks = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')));
      const faq = blocks.find((b) => b['@type'] === 'FAQPage');
      expect(faq, p).toBeTruthy();
      const main = s.slice(s.indexOf('<main'), s.indexOf('</main>')); // exclude the header's mobile-menu <details>
      expect([...main.matchAll(/<details/g)].length, p).toBe(faq.mainEntity.length);
    }
  });

  it('navigation uses real anchors, not click-handler buttons', () => {
    const s = html('/');
    expect([...s.matchAll(/<header[\s\S]*?<\/header>/g)][0][0]).not.toContain('<button');
    expect([...s.matchAll(/<a [^>]*href="\//g)].length).toBeGreaterThan(30);
  });
});
