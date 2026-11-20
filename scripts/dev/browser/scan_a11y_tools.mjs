/** Scans every tool page (Astro build) for the structural accessibility defects that live in the legacy tool components:
 *  unlabeled form controls, unnamed buttons, mobile horizontal overflow. Usage: node scan_a11y_tools.mjs out.json  (env ASTRO_URL, WORKERS) */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';
const A = process.env.ASTRO_URL || 'http://127.0.0.1:4399';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const ids = JSON.parse(fs.readFileSync(root + 'astro/registry/tool-registry.generated.json', 'utf8')).tools.map((t) => t.id);
const out = process.argv[2]; const W = +(process.env.WORKERS || 4); const q = [...ids]; const res = {};
const JS = `(() => { const r = document.querySelector('[data-tool-island]'); if (!r) return null; const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const nm = (e) => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby').split(' ')[0])?.textContent) || e.textContent || e.title || '').trim();
  const ctl = [...r.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')].filter((e) => vis(e) && !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title).length;
  const btn = [...r.querySelectorAll('button')].filter((b) => vis(b) && !nm(b)).length;
  return { controls: r.querySelectorAll('input:not([type=hidden]),select,textarea').length, unlabeled: ctl, unnamedButtons: btn, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth }; })()`;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);
async function w() { let p = await openPage(); await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  while (q.length) { const id = q.shift(); try { await withTimeout(p.goto(`${A}/tools/${id}`, 700), 40000); let v = null; for (let i = 0; i < 12 && !v; i++) { v = await p.evalJs(JS); if (!v) await p.sleep(250); } res[id] = v || { fatal: true }; }
    catch (e) { res[id] = { fatal: String(e.message) }; try { await p.close(); } catch {} p = await openPage(); await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); } }
  try { await p.close(); } catch {} }
await Promise.all(Array.from({ length: W }, w));
fs.writeFileSync(out, JSON.stringify(res));
const v = Object.entries(res).filter(([, x]) => !x.fatal);
console.log(`scanned ${v.length}/${ids.length} | tools with unlabeled controls: ${v.filter(([, x]) => x.unlabeled).length} (total ${v.reduce((s, [, x]) => s + x.unlabeled, 0)} controls) | with unnamed buttons: ${v.filter(([, x]) => x.unnamedButtons).length} | mobile overflow: ${v.filter(([, x]) => x.overflow).length} | fatal ${Object.values(res).filter((x) => x.fatal).length}`);
console.log('overflow:', v.filter(([, x]) => x.overflow).map(([k]) => k).join(', '));
process.exit(0);
