// Lazy search index for the Encyclopedia hub: [slug, title, category, short definition]. ~150 bytes per article.
import { getEncyclopedia } from '../../lib/encyclopedia';
export async function GET() {
  const { index } = await getEncyclopedia();
  const rows = index.entries.map((e) => [e.slug, e.title, e.categories[0]?.name ?? e.category?.name ?? 'Concept', e.shortDefinition.slice(0, 140)]);
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
