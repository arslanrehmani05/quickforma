// Candidate sitemap INDEX: the core sitemap plus every Encyclopedia chunk. At cutover this replaces the single
// protected sitemap.xml (robots.txt then points at this index). Splitting keeps every file far below protocol limits.
import { encyclopediaUrls, SITEMAP_CHUNK, SITE } from '../../lib/encyclopedia/sitemap';

export async function GET() {
  const n = Math.max(1, Math.ceil((await encyclopediaUrls()).length / SITEMAP_CHUNK));
  const files = [`${SITE}/sitemaps/core-candidate.xml`, ...Array.from({ length: n }, (_, i) => `${SITE}/sitemaps/encyclopedia/${i + 1}.xml`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files.map((f) => `  <sitemap>\n    <loc>${f}</loc>\n  </sitemap>\n`).join('')}</sitemapindex>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
