/**
 * Interaction parity test for ALL 511 tools: beyond default state. For each tool, in the Astro build AND the legacy build,
 * it applies the same deterministic input vectors to every number input, text input, textarea and select, then compares the
 * resulting visible output text. Differences are re-tested to separate real behaviour changes from nondeterminism
 * (random values, current time): if the Astro build disagrees with ITSELF across two identical runs, the tool is
 * nondeterministic, not different.
 *
 * Usage: node scripts/dev/browser/smoke_interactions.mjs results.json   (resumable; WORKERS=5, LIMIT=40 for a sample)
 *   ASTRO_URL (default http://127.0.0.1:4399)  LEGACY_URL (default http://127.0.0.1:5199)
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage, SET_INPUT } from './cdp.mjs';

const ASTRO = process.env.ASTRO_URL || 'http://127.0.0.1:4399';
const LEGACY = process.env.LEGACY_URL || 'http://127.0.0.1:5199';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const out = process.argv[2];
const WORKERS = +(process.env.WORKERS || 5);
const LIMIT = +(process.env.LIMIT || 0);
const all = JSON.parse(fs.readFileSync(root + 'astro/registry/tool-registry.generated.json', 'utf8')).tools.map((t) => t.id);
const tools = LIMIT ? all.filter((_, i) => i % Math.ceil(all.length / LIMIT) === 0) : all;
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const withTimeout = (p, ms, label) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + label)), ms))]);

// Deterministic vectors. Number inputs: the i-th input gets base + step*i. Text: fixed sample. Selects: option 1 (vector 2) / last (vector 3).
const VECTORS = [
  { n: [10, 3], text: 'QuickForma sample text 123, test.', select: 1 },
  { n: [100, 7], text: 'Another example: 45 + 55 = 100!', select: 2 },
  { n: [1, 1], text: 'x', select: -1 },
];

const APPLY = (side, v) => `(() => {
  const root = ${side === 'astro' ? `document.querySelector('[data-tool-island]')` : `document.querySelector('main .space-y-12 > *:first-child')`};
  if (!root) return -1;
  const set = (el, val) => { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); d.set.call(el, String(val)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  let touched = 0, ni = 0;
  for (const el of root.querySelectorAll('input, textarea, select')) {
    if (el.disabled || el.readOnly) continue;
    if (el.tagName === 'SELECT') { const n = el.options.length; if (n > 1) { el.selectedIndex = ${v.select} < 0 ? n - 1 : Math.min(${v.select}, n - 1); el.dispatchEvent(new Event('change', { bubbles: true })); touched++; } continue; }
    const t = (el.type || 'text').toLowerCase();
    if (t === 'number' || t === 'range') { set(el, ${v.n[0]} + ${v.n[1]} * ni++); touched++; }
    else if (t === 'text' || t === 'textarea' || t === 'search' || t === 'email' || t === 'url') { set(el, ${JSON.stringify(v.text)}); touched++; }
  }
  return touched;
})()`;

const readText = (side) => side === 'astro'
  ? `(document.querySelector('[data-tool-island]')||{}).innerText||''`
  : `(document.querySelector('main .space-y-12 > *:first-child')||{}).innerText||''`;

async function runSide(p, base, side, id) {
  await p.goto(`${base}/tools/${id}`, side === 'astro' ? 500 : 300);
  let t = '';
  for (let i = 0; i < 25 && t.length < 30; i++) { t = await p.evalJs(readText(side)); if (t.length < 30) await p.sleep(250); }
  const rows = [];
  for (const v of VECTORS) {
    const touched = await p.evalJs(APPLY(side, v));
    await p.sleep(250);
    rows.push({ touched, text: norm(await p.evalJs(readText(side))) });
  }
  return rows;
}

const results = (() => { try { return JSON.parse(fs.readFileSync(out, 'utf8')); } catch { return {}; } })();
const queue = tools.filter((id) => !results[id] || results[id].fatal);
console.log('to test:', queue.length, 'of', tools.length);

async function worker() {
  let p = await openPage();
  while (queue.length) {
    const id = queue.shift();
    let r;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        r = { id, astro: await withTimeout(runSide(p, ASTRO, 'astro', id), 40000, 'astro ' + id), legacy: await withTimeout(runSide(p, LEGACY, 'legacy', id), 40000, 'legacy ' + id) };
        // differing vectors are re-run on the Astro side to detect nondeterminism
        r.diff = []; r.selfDiff = [];
        const dv = r.astro.map((a, i) => (a.text !== r.legacy[i].text ? i : -1)).filter((i) => i >= 0);
        if (dv.length) {
          const again = await withTimeout(runSide(p, ASTRO, 'astro', id), 40000, 'astro-again ' + id);
          for (const i of dv) { r.diff.push(i); if (again[i].text !== r.astro[i].text) r.selfDiff.push(i); }
        }
        break;
      } catch (e) { r = { id, fatal: String(e.message).slice(0, 120) }; try { await p.close(); } catch { /* reopen below */ } p = await openPage(); }
    }
    results[id] = r;
    const n = Object.keys(results).length;
    if (n % 25 === 0) { fs.writeFileSync(out, JSON.stringify(results)); console.log('progress', n, '/', tools.length); }
  }
  try { await p.close(); } catch { /* ignore */ }
}

const t0 = Date.now();
const warm = await openPage(); await warm.goto(LEGACY + '/tools/roi-calculator', 7000); await warm.close();
await Promise.all(Array.from({ length: WORKERS }, worker));
fs.writeFileSync(out, JSON.stringify(results));
const vals = Object.values(results);
console.log(`done in ${Math.round((Date.now() - t0) / 1000)}s | tested ${vals.length} | fatal ${vals.filter((r) => r.fatal).length} | with a real difference ${vals.filter((r) => r.diff && r.diff.some((i) => !r.selfDiff.includes(i))).length} | nondeterministic ${vals.filter((r) => r.selfDiff && r.selfDiff.length).length}`);
