import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ADSENSE, adsEnabled } from '../../astro/ads/config';

const root = path.resolve(__dirname, '../..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

describe('AdSense readiness', () => {
  it('the privacy policy carries the disclosures AdSense requires', () => {
    const t = read('src/components/legal/PrivacyPolicy.tsx');
    expect(t).toMatch(/Google AdSense/);
    expect(t).toMatch(/Third-party vendors, including Google, use cookies to serve ads based on your prior visits/);
    expect(t).toMatch(/adssettings\.google\.com/);
    expect(t).toMatch(/aboutads\.info/);
    expect(t).toMatch(/policies\.google\.com\/technologies\/partner-sites/);
    expect(t).toMatch(/European Economic Area, the United Kingdom and Switzerland/);
    expect(t).not.toMatch(/does not currently show advertising|No account, no ads/);
  });

  it('ads stay off until a publisher ID is set, and the ID has the right format when it is', () => {
    if (ADSENSE.client) expect(ADSENSE.client).toMatch(/^ca-pub-\d{16}$/);
    expect(adsEnabled()).toBe(ADSENSE.client.startsWith('ca-pub-'));
  });

  it('ad slots sit outside the tools and games: after the tool island, before the FAQ, after the game island', () => {
    const tool = read('astro/pages/tools/[id].astro');
    expect(tool.indexOf('<AdSlot name="belowTool" />')).toBeGreaterThan(tool.indexOf('<ToolIsland />'));
    const seo = read('astro/components/ToolSeoSections.astro');
    expect(seo.indexOf('<AdSlot name="inContent" />')).toBeLessThan(seo.indexOf('<FaqStatic'));
    const game = read('astro/pages/mind/[game].astro');
    expect(game.indexOf('<AdSlot name="belowGame" />')).toBeGreaterThan(game.indexOf('<GameIsland />'));
  });

  it('every ad slot reserves its height so the page does not jump when an ad loads', () => {
    const slot = read('astro/ads/AdSlot.astro');
    expect(slot).toMatch(/min-height: 280px/);
    expect(slot).toMatch(/min-height: 250px/);
    expect(slot).toMatch(/aria-label="Advertisement"/);
  });

  it('the AdSense library is loaded late and never on the Studio', () => {
    expect(read('astro/layouts/BaseLayout.astro')).toMatch(/<AdLoader allowed=\{analytics\} \/>/);
    const loader = read('astro/ads/AdLoader.astro');
    expect(loader).toMatch(/Astro\.props\.allowed && adsEnabled\(\)/);
    expect(loader).toMatch(/requestIdleCallback/);
  });
});
