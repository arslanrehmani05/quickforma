// Candidate sitemap for everything except the Encyclopedia: home, hubs, legal, Mind hub, tools and games.
// Honors the indexing gate: with ASTRO_INDEX_GATE=enforce, held pages are omitted (they are noindex).
import readiness from '../../registry/content-readiness.generated.json';
import { HUBS, LEGAL } from '../../registry/hubs';
import { xml, SITE } from '../../lib/encyclopedia/sitemap';
import { GATE_MODE, isHeldTier } from '../../registry/readiness';

export function GET() {
  const keep = (r: { tier: string }) => GATE_MODE !== 'enforce' || !isHeldTier(r.tier);
  const urls = [
    '', ...HUBS.map((h) => `/${h.id}`), ...LEGAL.map((l) => `/${l.slug}`), '/mind',
    ...(readiness.tools as { id: string; tier: string }[]).filter(keep).map((r) => `/tools/${r.id}`),
    ...(readiness.games as { id: string; tier: string }[]).filter(keep).map((r) => `/mind/${r.id}`),
  ].map((u) => ({ loc: `${SITE}${u}` }));
  return new Response(xml(urls), { headers: { 'Content-Type': 'application/xml' } });
}
