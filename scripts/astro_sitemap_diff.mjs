/**
 * Compares the sitemap that the Astro build would publish (index -> core + Encyclopedia chunks) with the protected current
 * public/sitemap.xml. Read-only. Usage: node scripts/astro_sitemap_diff.mjs [distDir=dist-astro] [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.resolve(root, process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || 'dist-astro');
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const norm = (u) => u.replace(/\/$/, '');

const current = locs(fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8')).map(norm);
const index = locs(fs.readFileSync(path.join(dist, 'sitemaps/index-candidate.xml'), 'utf8'));
const next = index.flatMap((u) => locs(fs.readFileSync(path.join(dist, new URL(u).pathname), 'utf8'))).map(norm);

const cur = new Set(current), nxt = new Set(next);
const removed = current.filter((u) => !nxt.has(u));
const added = next.filter((u) => !cur.has(u));
const dupes = next.length - nxt.size;
const kind = (u) => (u.includes('/encyclopedia/') ? 'encyclopedia' : u.includes('/tools/') ? 'tool' : u.includes('/mind/') ? 'game' : 'page');
const count = (a) => a.reduce((m, u) => ((m[kind(u)] = (m[kind(u)] || 0) + 1), m), {});
const report = { current: current.length, next: next.length, unchanged: current.length - removed.length, removed: removed.length, added: added.length, duplicatesInNext: dupes, removedByKind: count(removed), addedByKind: count(added), removedSample: removed.slice(0, 60), addedSample: added.slice(0, 40) };
if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
else console.log(report);
