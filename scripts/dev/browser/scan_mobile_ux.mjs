/** Phone usability scan of every tool page (Astro build) at 390x844: tap targets under 40 px, text under 11 px, input font under 16 px, page-wide horizontal overflow.
 *  Usage: node scan_mobile_ux.mjs out.json   (env ASTRO_URL, WORKERS, IDS=a,b) */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';
const A = process.env.ASTRO_URL || 'http://127.0.0.1:4399';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const ids = process.env.IDS ? process.env.IDS.split(',') : JSON.parse(fs.readFileSync(root + 'astro/registry/tool-registry.generated.json', 'utf8')).tools.map((t) => t.id);
const out = process.argv[2]; const W = +(process.env.WORKERS || 4); const q = [...ids]; const res = {};
const JS = `(() => { const r = document.querySelector('[data-tool-island]'); if (!r) return null;
  const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const sig = (e) => e.tagName.toLowerCase() + '.' + (typeof e.className === 'string' ? e.className.split(/\\s+/).filter((c) => /^(p[xy]?-|w-|h-|text-|rounded|bg-|border)/.test(c)).slice(0, 4).join('.') : '');
  const small = []; for (const e of r.querySelectorAll('button, select, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), [role=button], summary, a')) { if (!vis(e)) continue; const b = e.getBoundingClientRect(); if (e.tagName === 'A' && e.closest('p, li')) continue; if (b.height < 40 || (b.width < 40 && e.tagName !== 'A')) small.push({ s: sig(e), h: Math.round(b.height), w: Math.round(b.width), t: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 20) }); }
  const tiny = []; const walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = walker.nextNode())) { const t = n.textContent.trim(); if (t.length < 2) continue; const p = n.parentElement; if (!p || !vis(p)) continue; const fs = parseFloat(getComputedStyle(p).fontSize); if (fs < 11) tiny.push({ s: sig(p), fs, t: t.slice(0, 20) }); }
  const smallInputs = [...r.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]), select, textarea')].filter((e) => vis(e) && parseFloat(getComputedStyle(e).fontSize) < 16).length;
  return { small: small.slice(0, 12), nSmall: small.length, tiny: tiny.slice(0, 6), nTiny: tiny.length, smallInputs, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth }; })()`;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);
async function w() { let p = await openPage(); await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await p.send('Network.enable'); await p.send('Network.setBlockedURLs', { urls: ['*googletagmanager*', '*clarity.ms*', '*fonts.g*', '*sanity.io*'] });
  while (q.length) { const id = q.shift(); try { await withTimeout(p.goto(`${A}/tools/${id}`, 700), 40000); let v = null; for (let i = 0; i < 12 && !v; i++) { v = await p.evalJs(JS); if (!v) await p.sleep(300); } res[id] = v || { fatal: 'no island' }; }
    catch (e) { res[id] = { fatal: String(e.message) }; try { await p.close(); } catch {} p = await openPage(); await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); } }
  try { await p.close(); } catch {} }
await Promise.all(Array.from({ length: W }, w));
fs.writeFileSync(out, JSON.stringify(res));
const v = Object.entries(res).filter(([, x]) => !x.fatal);
console.log(`scanned ${v.length}/${ids.length} | tools with small tap targets: ${v.filter(([, x]) => x.nSmall).length} (${v.reduce((s, [, x]) => s + x.nSmall, 0)} targets) | tiny text: ${v.filter(([, x]) => x.nTiny).length} tools | inputs under 16px: ${v.reduce((s, [, x]) => s + x.smallInputs, 0)} | page overflow: ${v.filter(([, x]) => x.overflow).length} | fatal ${Object.values(res).filter((x) => x.fatal).length}`);
process.exit(0);
