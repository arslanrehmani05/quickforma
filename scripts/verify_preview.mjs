/**
 * Verifies a deployed PREVIEW of the Astro site against astro/deploy/vercel.astro.json and the redirect map.
 * Read-only HTTP GET/HEAD requests, redirects NOT followed. Usage: node scripts/verify_preview.mjs https://<preview-host> [--sample N]
 * Optional env VERCEL_BYPASS_SECRET (Protection Bypass for Automation) lets it pass Vercel Authentication; it is only sent as a header, never printed.
 * Exit code 1 if any check fails. Prints the exact observed Location headers so query-string behaviour is visible.
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = (process.argv[2] || '').replace(/\/$/, '');
if (!/^https:\/\//.test(base)) { console.error('usage: node scripts/verify_preview.mjs https://<preview-host>'); process.exit(2); }
const sampleArg = process.argv.indexOf('--sample');
const SAMPLE = sampleArg > 0 ? +process.argv[sampleArg + 1] : 0;
const map = JSON.parse(fs.readFileSync(root + 'astro/registry/redirect-map.generated.json', 'utf8')).redirects;
const games = JSON.parse(fs.readFileSync(root + 'astro/registry/game-registry.generated.json', 'utf8')).games.map((g) => g.id);

const fails = []; let n = 0;
const get = (p, method = 'GET') => fetch(base + p, { method, redirect: 'manual', headers: { 'user-agent': 'quickforma-preview-verify', ...(process.env.VERCEL_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_BYPASS_SECRET } : {}) } });
const check = (ok, msg) => { n++; if (!ok) { fails.push(msg); console.log('FAIL', msg); } };
const locPath = (r) => { const l = r.headers.get('location') || ''; try { const u = new URL(l, base); return u.pathname + u.search; } catch { return l; } };

// 1. Plain redirects: 301 + exact destination
let plain = map.filter((r) => !r.from.includes('?'));
if (SAMPLE) plain = plain.filter((_, i) => i % Math.ceil(plain.length / SAMPLE) === 0);
for (const r of plain) { const res = await get(r.from, 'HEAD'); check(res.status === 301 && locPath(res).split('?')[0] === r.to, `${r.from}: expected 301 -> ${r.to}, got ${res.status} -> ${res.headers.get('location')}`); }
// 2. Legacy game query URLs (observe whether ?game= is carried over)
const observed = [];
for (const id of SAMPLE ? games.slice(0, 5) : games) { const res = await get(`/mind?game=${id}`, 'HEAD'); const lp = locPath(res); observed.push(lp); check(res.status === 301 && lp === `/mind/${id}`, `/mind?game=${id}: expected 301 -> /mind/${id} exactly (no query), got ${res.status} -> ${lp}`); }
console.log('observed game redirect Location (first 3):', observed.slice(0, 3), '| query carried over:', observed.some((l) => l.includes('?')));
check((await get('/mind?game=does-not-exist', 'HEAD')).status === 200, '/mind?game=<unknown> should serve the /mind hub (200)');
// 3. Studio deep links serve the Studio page, not a 404, and are not redirected
for (const p of ['/studio', '/studio/structure', '/studio/structure/encyclopediaEntry', '/studio/vision']) { const res = await get(p); const t = res.status === 200 ? await res.text() : ''; check(res.status === 200 && /Studio/i.test(t), `${p}: expected 200 Studio page, got ${res.status}`); }
// 3b. Studio protections: noindex header + meta, no analytics scripts
for (const p of ['/studio', '/studio/structure']) { const res = await get(p); const t = await res.text(); const xr = res.headers.get('x-robots-tag') || '';
  check(/noindex/.test(xr), `${p}: X-Robots-Tag should contain noindex, got "${xr}"`);
  if (p === '/studio') { check(/<meta name="robots" content="noindex, nofollow, noarchive"/.test(t), '/studio: robots meta missing'); check(!/googletagmanager|clarity\.ms/.test(t), '/studio: must not load GA4 or Clarity'); }
  check(/no-store/.test(res.headers.get('cache-control') || ''), `${p}: cache-control should be no-store`); }
// 3c. Crawler user agents must get the same pages (no 403/429/challenge). Real bot IP verification is not possible from here.
const BOTS = { Googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', Bingbot: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)', GPTBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.1; +https://openai.com/gptbot)' };
const SAMPLE_URLS = ['/', '/business', '/developers', '/students', '/mind', '/mind/math-sprint', '/encyclopedia', '/privacy', '/tools/roi-calculator', '/tools/word-counter', '/tools/mortgage-loan-calculator', '/tools/markup-margin-calculator', '/tools/gpa-calculator', '/tools/password-generator', '/robots.txt', '/sitemap.xml'];
for (const [name, ua] of Object.entries(BOTS)) for (const u of SAMPLE_URLS) { const r = await fetch(base + u, { redirect: 'manual', headers: { 'user-agent': ua, ...(process.env.VERCEL_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_BYPASS_SECRET } : {}) } }); await r.arrayBuffer(); check(r.status === 200, `${name} ${u}: expected 200, got ${r.status}`); }
// 4. Real 404 (not the old SPA soft-404), trailing slash redirect, canonical pages
const nf = await get('/this-page-does-not-exist-xyz'); check(nf.status === 404, `unknown URL should be 404, got ${nf.status}`);
const ts = await get('/tools/roi-calculator/', 'HEAD'); check([301, 308].includes(ts.status) && locPath(ts) === '/tools/roi-calculator', `trailing slash: got ${ts.status} -> ${ts.headers.get('location')}`);
for (const p of ['/', '/business', '/tools/roi-calculator', '/mind', '/mind/math-sprint', '/encyclopedia', '/privacy']) { const res = await get(p); const t = await res.text(); check(res.status === 200 && /<h1/.test(t) && /rel="canonical"/.test(t), `${p}: expected 200 with h1 and canonical, got ${res.status}`); }
// 5. Headers and sitemap
const css = await (await get('/')).text(); const asset = /\/_astro\/[^"']+\.(?:js|css)/.exec(css)?.[0];
if (asset) { const a = await get(asset, 'HEAD'); check(/immutable/.test(a.headers.get('cache-control') || ''), `${asset}: cache-control should be immutable, got ${a.headers.get('cache-control')}`); }
const sw = await get('/sw.js', 'HEAD'); check(/max-age=0/.test(sw.headers.get('cache-control') || ''), `/sw.js cache-control: ${sw.headers.get('cache-control')}`);
const sm = await get('/sitemap.xml'); const smt = await sm.text(); check(sm.status === 200 && /<(urlset|sitemapindex)/.test(smt), `/sitemap.xml: ${sm.status}`);
// 6. Preview deployments must not be indexed
const hdr = (await get('/', 'HEAD')).headers.get('x-robots-tag'); console.log('x-robots-tag on preview:', hdr);
console.log(`\n${n - fails.length}/${n} checks passed`);
process.exit(fails.length ? 1 : 0);
