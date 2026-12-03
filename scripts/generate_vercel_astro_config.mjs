/**
 * Generates the CANDIDATE Vercel configuration for the Astro site: astro/deploy/vercel.astro.json.
 * It is never applied automatically. At cutover the owner copies it over vercel.json (the current vercel.json is untouched).
 *
 * Inputs: astro/registry/redirect-map.generated.json (from generate_astro_tool_registry.mjs), game-registry.generated.json.
 * Rules (Vercel docs, vercel.json reference): redirects are evaluated before the filesystem, `statusCode: 301` is used
 * (the default `permanent: true` would be 308), `trailingSlash: false` matches the Astro `trailingSlash: 'never'` output,
 * and there is deliberately NO catch-all rewrite: unknown URLs get the real 404 page (404.html).
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (p) => JSON.parse(fs.readFileSync(root + p, 'utf8'));
const { redirects } = read('astro/registry/redirect-map.generated.json');
const games = read('astro/registry/game-registry.generated.json');
const gameIds = (Array.isArray(games) ? games : games.games).map((g) => g.id).sort();

const plain = redirects.filter((r) => !r.from.includes('?'));
const queryRules = redirects.filter((r) => r.from.startsWith('/mind?game='));
if (queryRules.length !== gameIds.length) throw new Error(`game query redirects (${queryRules.length}) != games (${gameIds.length})`);

const out = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  trailingSlash: false,
  redirects: [
    ...plain.map((r) => ({ source: r.from, destination: r.to, statusCode: 301 })),
    // Legacy Ledger/blog sub-paths (the legacy sitemap and router used them) go to the Encyclopedia hub.
    { source: '/blog/:path*', destination: '/encyclopedia', statusCode: 301 },
    { source: '/ledger', destination: '/encyclopedia', statusCode: 301 },
    { source: '/ledger/:path*', destination: '/encyclopedia', statusCode: 301 },
    { source: '/category/:path*', destination: '/encyclopedia', statusCode: 301 },
    // /mind?game=<id> -> /mind/<id>. The trailing `?game=` in the destination overrides the passed-through parameter so the final URL is clean
    // (verified on a real Vercel preview: without it Vercel appends ?game=<id> to the destination). One query-aware rule, limited to the real game ids (an unknown id falls through to the /mind hub).
    { source: '/mind', has: [{ type: 'query', key: 'game', value: `(?<game>${gameIds.join('|')})` }], destination: '/mind/:game?game=', statusCode: 301 },
  ],
  // Studio deep links (/studio/structure/..., /studio/vision) are client-side routes of the single Studio page.
  rewrites: [{ source: '/studio/:path+', destination: '/studio' }],
  headers: [
    // Studio (and its deep links): never indexed, never cached by shared caches
    { source: '/studio/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }, { key: 'Cache-Control', value: 'private, no-store' }] },
    { source: '/_astro/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }] },
    {
      source: '/sitemap.xml',
      headers: [
        { key: 'Content-Type', value: 'application/xml; charset=utf-8' },
        { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' },
      ],
    },
    {
      source: '/sitemaps/(.*)',
      headers: [
        { key: 'Content-Type', value: 'application/xml; charset=utf-8' },
        { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' },
      ],
    },
    { source: '/robots.txt', headers: [{ key: 'Content-Type', value: 'text/plain; charset=utf-8' }] },
  ],
};

fs.mkdirSync(root + 'astro/deploy', { recursive: true });
fs.writeFileSync(root + 'astro/deploy/vercel.astro.json', JSON.stringify(out, null, 2) + '\n');
console.log(`vercel.astro.json: ${out.redirects.length} redirects (limit 2,048), ${out.rewrites.length} rewrite, ${out.headers.length} header rules`);
