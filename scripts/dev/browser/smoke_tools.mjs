import { openPage } from './cdp.mjs';
import fs from 'node:fs';
/**
 * Browser parity + hydration smoke test for ALL 511 tools: loads each tool in the Astro build and in the legacy
 * build, then checks island hydration, exactly one <h1>, real console errors, and default-state text parity.
 * Usage: node scripts/dev/browser/smoke_tools.mjs results.json   (resumable; WORKERS=5 env to tune)
 */
const ASTRO = process.env.ASTRO_URL || 'http://127.0.0.1:4399';   // npm run astro:preview -- --port 4399
const LEGACY = process.env.LEGACY_URL || 'http://127.0.0.1:5199'; // legacy production build: npx vite build --outDir /tmp/legacy && npx vite preview --outDir /tmp/legacy --port 5199
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const out = process.argv[2];
const WORKERS = +(process.env.WORKERS || 4);
const allTools = JSON.parse(fs.readFileSync(root + '/astro/registry/tool-registry.generated.json', 'utf8')).tools.map(t => t.id);
// LIMIT=40 tests an evenly spread sample of 40 tools instead of all 511.
const LIMIT = +(process.env.LIMIT || 0);
const tools = LIMIT ? allTools.filter((_, i) => i % Math.ceil(allTools.length / LIMIT) === 0) : allTools;
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const IGNORE = /googletagmanager|clarity\.ms|fonts\.g|google-analytics|favicon|apple-mobile-web-app-capable/i;
const real = (logs, ex) => [...logs.filter(l => /error/.test(l.type) && !IGNORE.test(l.text)), ...ex.map(e => ({ type: 'exception', text: e }))];
const withTimeout = (p, ms, label) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + label)), ms))]);
const results = existing();
function existing() { try { return JSON.parse(fs.readFileSync(out, 'utf8')); } catch { return {}; } }
const queue = tools.filter(id => !results[id] || results[id].fatal);
console.log('to test:', queue.length, '(already done:', tools.length - queue.length, ')');
let page = null;
const fresh = async () => { try { await page?.close(); } catch {} page = await openPage(); return page; };
async function testOne(p, id) {
  const r = { id };
  await p.goto(`${ASTRO}/tools/${id}`, 800);
  const a = await p.evalJs(`(() => ({ unhydrated: [...document.querySelectorAll('astro-island')].filter(i=>i.hasAttribute('ssr')).length, islands: document.querySelectorAll('astro-island').length, h1: document.querySelectorAll('h1').length, text: (document.querySelector('[data-tool-island]')||{}).innerText||'' }))()`);
  r.astro = { unhydrated: a.unhydrated, islands: a.islands, h1: a.h1, text: norm(a.text), errors: real(p.logs, p.exceptions) };
  await p.goto(`${LEGACY}/tools/${id}`, 300);
  let l = '';
  for (let i = 0; i < 25 && l.length < 40; i++) { l = await p.evalJs(`(document.querySelector('main .space-y-12 > *:first-child')||{}).innerText||''`); if (l.length < 40) await p.sleep(300); }
  r.legacy = { text: norm(l), errors: real(p.logs, p.exceptions) };
  return r;
}
async function worker() {
  let p = await openPage();
  while (queue.length) {
    const id = queue.shift();
    let r;
    for (let attempt = 0; attempt < 3; attempt++) {
      try { r = await withTimeout(testOne(p, id), 45000, id); break; }
      catch (e) { r = { id, fatal: String(e.message).slice(0, 120) }; try { await p.close(); } catch {} p = await openPage(); }
    }
    results[id] = r; if (Object.keys(results).length <= 8) console.log('done', id, r.fatal || 'ok');
    const n = Object.keys(results).length;
    if (n % 25 === 0) { fs.writeFileSync(out, JSON.stringify(results)); console.log("progress", n, '/', tools.length); }
  }
  try { await p.close(); } catch {}
}
const t0 = Date.now();
const warm = await openPage(); await warm.goto(LEGACY + '/tools/roi-calculator', 7000); await warm.close();
await Promise.all(Array.from({ length: WORKERS }, worker));
fs.writeFileSync(out, JSON.stringify(results));
console.log('done in', Math.round((Date.now() - t0) / 1000), 's;', Object.values(results).filter(r => r.fatal).length, 'fatal');
