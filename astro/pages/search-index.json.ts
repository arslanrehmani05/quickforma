// Compact tool search index, generated at build time and fetched lazily by the header search the first
// time it is opened. Shape: [id, name, category, description, keywords].
import { TOOLS_CATALOG } from '../../src/data/toolsCatalog';

export function GET() {
  const rows = TOOLS_CATALOG.map((t) => [t.id, t.name, t.categoryLabel, t.description, t.keywords.join(' ')]);
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
