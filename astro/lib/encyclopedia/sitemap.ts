import { getEncyclopedia, categoryUrl, entryUrl } from './index';
import { robotsForCategory } from '../../registry/readiness';

/** Sitemap files are split so none approaches the 50,000-URL / 50 MB protocol limits: 5,000 URLs per file. */
export const SITEMAP_CHUNK = 5000;
export const SITE = 'https://www.quickforma.com';

export interface SitemapUrl { loc: string; lastmod?: string }

/** Hub + category pages + every article, in a stable order. A-Z index pages are noindex and never listed.
 *  Thin categories are left out when the indexing gate is enforced. lastmod is the article's real _updatedAt date. */
export async function encyclopediaUrls(): Promise<SitemapUrl[]> {
  const { index } = await getEncyclopedia();
  const day = (iso: string) => (iso ? iso.slice(0, 10) : undefined);
  return [
    { loc: `${SITE}/encyclopedia` },
    ...index.categories.filter((c) => robotsForCategory(c.count) === undefined).map((c) => ({ loc: `${SITE}${categoryUrl(c.slug)}` })),
    ...index.entries.map((e) => ({ loc: `${SITE}${entryUrl(e.slug)}`, lastmod: day(e._updatedAt) })),
  ];
}

export const xml = (urls: SitemapUrl[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}  </url>\n`).join('')}</urlset>\n`;
