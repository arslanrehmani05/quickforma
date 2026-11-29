/**
 * Does a typed value actually stick? For every tool, sets each visible number/text input (first 8) to "7" the way a browser does
 * (native value setter + input event) and reports inputs whose value is NOT 7 a moment later (the component overwrote it).
 * This catches handlers that treat the React event object as the value (Number(event) = NaN), which parity tests cannot see.
 * Usage: ASTRO_URL=http://127.0.0.1:4399 node scan_input_sticks.mjs out.json [--live https://www.quickforma.com]
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';
const live = process.argv.includes('--live') ? process.argv[process.argv.indexOf('--live') + 1] : null;
const A = live || process.env.ASTRO_URL || 'http://127.0.0.1:4399';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const idsFile = root + 'scripts/dev/tool-ids.json';
const ids = process.env.IDS ? process.env.IDS.split(',') : fs.existsSync(idsFile) ? JSON.parse(fs.readFileSync(idsFile, 'utf8')) : JSON.parse(fs.readFileSync(root + 'astro/registry/tool-registry.generated.json', 'utf8')).tools.map((t) => t.id);
const out = process.argv[2]; const W = +(process.env.WORKERS || 4); const q = [...ids]; const res = {};
const ROOT = live ? `document.querySelector('main .space-y-12 > *:first-child')` : `document.querySelector('[data-tool-island]')`;
const JS = `(async () => { const r = ${ROOT}; if (!r) return null; const sleep = (ms) => new Promise((x) => setTimeout(x, ms));
  const inputs = [...r.querySelectorAll('input')].filter((i) => ['number', 'text'].includes(i.type) && !i.disabled && !i.readOnly && i.getBoundingClientRect().width > 0).slice(0, 8);
  const bad = []; let n = 0;
  for (const el of inputs) { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); const before = el.value; d.set.call(el, '7'); el.dispatchEvent(new Event('input', { bubbles: true })); await sleep(60); n++; if (el.value !== '7') bad.push((el.id || el.name || el.type) + ':' + before + '->' + el.value); }
  return { inputs: n, stuck: bad.length, bad: bad.slice(0, 4) }; })()`;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);
async function w() { let p = await openPage(); while (q.length) { const id = q.shift(); try { await withTimeout(p.goto(`${A}/tools/${id}`, 600), 40000); let v = null; for (let i = 0; i < 14 && !v; i++) { v = await p.evalJs(JS).catch(() => null); if (!v) await p.sleep(300); } res[id] = v || { fatal: true }; } catch (e) { res[id] = { fatal: String(e.message) }; try { await p.close(); } catch {} p = await openPage(); } } try { await p.close(); } catch {} }
await Promise.all(Array.from({ length: W }, w));
fs.writeFileSync(out, JSON.stringify(res));
const v = Object.entries(res).filter(([, x]) => !x.fatal);
console.log(`scanned ${v.length}/${ids.length} | tools where a typed value does NOT stick: ${v.filter(([, x]) => x.stuck).length} | tools with no inputs: ${v.filter(([, x]) => !x.inputs).length} | fatal ${Object.values(res).filter((x) => x.fatal).length}`);
process.exit(0);
