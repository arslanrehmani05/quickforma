// Candidate sitemap chunks for the Encyclopedia: /sitemaps/encyclopedia/1.xml, 2.xml, ... (5,000 URLs each).
// Not referenced by robots.txt yet; the protected public/sitemap.xml is untouched until the owner approves the swap.
import { encyclopediaUrls, xml, SITEMAP_CHUNK } from '../../../lib/encyclopedia/sitemap';

export async function getStaticPaths() {
  const n = Math.max(1, Math.ceil((await encyclopediaUrls()).length / SITEMAP_CHUNK));
  return Array.from({ length: n }, (_, i) => ({ params: { n: String(i + 1) } }));
}
export async function GET({ params }: { params: { n: string } }) {
  const all = await encyclopediaUrls();
  const i = Number(params.n) - 1;
  return new Response(xml(all.slice(i * SITEMAP_CHUNK, (i + 1) * SITEMAP_CHUNK)), { headers: { 'Content-Type': 'application/xml' } });
}
