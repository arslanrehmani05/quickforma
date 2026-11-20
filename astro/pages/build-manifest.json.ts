// Deterministic fingerprint of what this build contains. scripts/encyclopedia_sync_check.mjs compares it with the
// current Sanity state to decide whether a rebuild is needed. No timestamps: identical input => identical file.
import { getEncyclopedia } from '../lib/encyclopedia';
export async function GET() {
  const { data } = await getEncyclopedia();
  const body = { schema: 1, encyclopedia: { hash: data.report.manifestHash, articles: data.entries.length, categories: data.categories.length, redirects: data.report.redirects,
    // newest _updatedAt among the articles this build used (deterministic for identical input); lets the sync check measure how old pending changes are
    newestUpdatedAt: data.entries.reduce((m, e) => (e._updatedAt > m ? e._updatedAt : m), '') || null } };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
}
