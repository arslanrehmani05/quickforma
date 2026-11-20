/**
 * Audits astro/deploy/vercel.astro.json against the route inventory, without any network access.
 * Checks: duplicate sources, redirect loops, chains (a destination that is itself redirected), pattern rules that would
 * shadow a real page, destinations that do not exist, and - for every legacy URL (current sitemap, bare tool slugs, game
 * query URLs, trailing-slash variants) - that it ends on a real page in at most ONE redirect hop.
 * Usage: node scripts/audit_redirects.mjs [distDir=dist-astro] [--json]   (exit 1 on any problem)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.resolve(root, process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || 'dist-astro');
const cfg = JSON.parse(fs.readFileSync(root + 'astro/deploy/vercel.astro.json', 'utf8'));
const map = JSON.parse(fs.readFileSync(root + 'astro/registry/redirect-map.generated.json', 'utf8')).redirects;
const tools = JSON.parse(fs.readFileSync(root + 'astro/registry/tool-registry.generated.json', 'utf8')).tools.map((t) => t.id);
const games = JSON.parse(fs.readFileSync(root + 'astro/registry/game-registry.generated.json', 'utf8')).games.map((g) => g.id);

const pageExists = (u) => { const p = u.replace(/\/$/, '') || '/'; return fs.existsSync(path.join(dist, p, 'index.html')) || fs.existsSync(path.join(dist, p + '.html')) || (p !== '/' && fs.existsSync(path.join(dist, p)) && fs.statSync(path.join(dist, p)).isFile()); };

// Vercel path pattern -> RegExp (supports :name, :name*, :name+, literal paths used by this config)
const toRegex = (src) => new RegExp('^' + src.replace(/\/:([A-Za-z_]+)\*/g, '(?:/(?<$1>.*))?').replace(/\/:([A-Za-z_]+)\+/g, '/(?<$1>.+)').replace(/:([A-Za-z_]+)/g, '(?<$1>[^/]+)') + '/?$');
const rules = cfg.redirects.map((r) => ({ ...r, re: toRegex(r.source) }));

function resolve(url) { // returns {status, to?, hops}
  const [pathname, qs = ''] = url.split('?'); const q = new URLSearchParams(qs);
  let cur = pathname, hops = 0; const seen = [];
  for (;;) {
    let hit = null;
    for (const r of rules) {
      const m = r.re.exec(cur); if (!m) continue;
      let groups = { ...(m.groups || {}) }; let ok = true;
      for (const h of r.has || []) { if (h.type !== 'query') { ok = false; break; } const v = q.get(h.key); const hm = v == null ? null : new RegExp('^' + h.value + '$').exec(v); if (!hm) { ok = false; break; } groups = { ...groups, ...(hm.groups || {}) }; }
      if (!ok) continue;
      hit = { to: r.destination.replace(/:([A-Za-z_]+)/g, (_, n) => groups[n] ?? ''), rule: r.source }; break;
    }
    if (!hit) return { final: cur, hops, exists: pageExists(cur), seen };
    if (seen.includes(hit.to)) return { loop: true, seen };
    seen.push(cur); cur = hit.to.split('?')[0]; hops++; if (hops > 5) return { loop: true, seen };
    q.clear?.();
  }
}

const problems = []; const note = (m) => problems.push(m);
// 1. duplicate sources / loops / chains / shadowing / dead destinations (static analysis)
const keys = cfg.redirects.map((r) => r.source + JSON.stringify(r.has ?? '')); keys.forEach((k, i) => { if (keys.indexOf(k) !== i) note(`duplicate source ${cfg.redirects[i].source}`); });
let chains = 0, loops = 0, shadowed = 0, dead = 0;
for (const r of cfg.redirects) {
  if (!/[:*]/.test(r.destination)) {
    const next = resolve(r.destination);
    if (next.loop) { loops++; note(`loop at ${r.source}`); } else if (next.hops > 0) { chains++; note(`chain: ${r.source} -> ${r.destination} -> ${next.final}`); }
    else if (!pageExists(r.destination)) { dead++; note(`dead destination ${r.source} -> ${r.destination}`); }
  }
  if (!r.has && !/[:*]/.test(r.source) && pageExists(r.source)) { shadowed++; note(`shadows a real page: ${r.source}`); }
}
// pattern rules must not match any real page
const allPages = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!['_astro', 'chunks'].includes(e.name)) walk(p); } else if (e.name === 'index.html') allPages.push('/' + path.relative(dist, d)); } };
walk(dist);
for (const r of rules.filter((x) => /[:*]/.test(x.source) && !x.has)) for (const pg of allPages) if (r.re.test(pg) && !pg.startsWith('/studio')) { shadowed++; note(`pattern ${r.source} shadows real page ${pg}`); }
// 2. inventory of legacy URLs
const sm = [...fs.readFileSync(root + 'public/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const inventory = new Set([...sm, ...tools.map((t) => '/' + t), ...map.filter((m) => !m.from.includes('?')).map((m) => m.from), ...games.map((g) => `/mind?game=${g}`), '/mind', '/mind?game=nope', '/blog', '/blog/some-post', '/ledger', '/ledger/x', '/category/finance']);
const stat = { direct200: 0, oneHop: 0, notFound: 0, bad: 0 }; const bad = [];
for (const u of inventory) {
  const r = resolve(u);
  if (r.loop) { stat.bad++; bad.push(u + ' loop'); continue; }
  if (r.hops === 0) { if (r.exists) stat.direct200++; else if (u.startsWith('/blog/') || u === '/mind?game=nope') stat.notFound++; else { stat.notFound++; bad.push(u + ' -> 404'); } }
  else if (r.hops === 1 && r.exists) stat.oneHop++; else { stat.bad++; bad.push(`${u} -> ${r.final} (hops ${r.hops}, exists ${r.exists})`); }
}
for (const b of bad) note('inventory: ' + b);
// 3. trailing-slash variants: handled by trailingSlash:false (platform), assert the setting
if (cfg.trailingSlash !== false) note('trailingSlash must be false');
const report = { rules: cfg.redirects.length, inventory: inventory.size, ...stat, chains, loops, shadowed, dead, problems: problems.length };
if (process.argv.includes('--json')) console.log(JSON.stringify({ ...report, details: problems }, null, 2)); else { console.log(report); problems.slice(0, 30).forEach((p) => console.log(' -', p)); }
process.exit(problems.length ? 1 : 0);
