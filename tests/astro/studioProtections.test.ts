// Studio protections (Stage 90-100): never indexed, never recorded by analytics. The Studio code itself is unchanged.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const dist = path.join(root, 'dist-astro');
const built = fs.existsSync(path.join(dist, 'studio/index.html'));
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'astro/deploy/vercel.astro.json'), 'utf8'));

describe('Studio protections', () => {
  it.skipIf(!built && !process.env.CI)('the built Studio page is noindex,nofollow,noarchive and carries NO GA4 or Clarity', () => {
    const h = fs.readFileSync(path.join(dist, 'studio/index.html'), 'utf8');
    expect(h).toMatch(/<meta name="robots" content="noindex, nofollow, noarchive"/);
    expect(h).not.toMatch(/googletagmanager|G-YF1E8G3EDE|clarity\.ms|xx23wojkqo|dataLayer/);
  });
  it.skipIf(!built && !process.env.CI)('every other page type keeps GA4 and Clarity (analytics not lost site-wide)', () => {
    for (const p of ['index.html', 'business/index.html', 'tools/roi-calculator/index.html', 'mind/math-sprint/index.html', 'encyclopedia/index.html', 'privacy/index.html']) {
      const h = fs.readFileSync(path.join(dist, p), 'utf8');
      expect(h, p).toMatch(/googletagmanager\.com\/gtag\/js\?id=G-YF1E8G3EDE/);
      expect(h, p).toMatch(/clarity\.ms/);
    }
  });
  it('the candidate Vercel config sends X-Robots-Tag and no-store for /studio and its deep links', () => {
    const r = cfg.headers.find((h: any) => h.source === '/studio/:path*');
    expect(r).toBeTruthy();
    const v = Object.fromEntries(r.headers.map((x: any) => [x.key, x.value]));
    expect(v['X-Robots-Tag']).toBe('noindex, nofollow, noarchive');
    expect(v['Cache-Control']).toMatch(/no-store/);
  });
  it('Studio is not in any sitemap candidate and not blocked by robots.txt (a Disallow would stop crawlers from ever seeing the noindex)', () => {
    for (const f of ['astro/registry/sitemap-candidate-all.generated.xml', 'astro/registry/sitemap-candidate-gated.generated.xml']) expect(fs.readFileSync(path.join(root, f), 'utf8')).not.toMatch(/\/studio/);
    expect(fs.readFileSync(path.join(root, 'public/robots.txt'), 'utf8')).not.toMatch(/Disallow:\s*\/studio/i);
  });
  it('the Studio sources are untouched (no diff against the baseline commit)', () => {
    // compared by content hash recorded when the migration started; sanity.config.ts / StudioPage.tsx must not change
    const { execFileSync } = require('node:child_process');
    const out = execFileSync('git', ['diff', '--stat', 'ea62ea6', 'HEAD', '--', 'sanity.config.ts', 'sanity.cli.ts', 'src/pages/StudioPage.tsx', 'src/sanity'], { cwd: root, encoding: 'utf8' });
    expect(out.trim()).toBe('');
  });
});
