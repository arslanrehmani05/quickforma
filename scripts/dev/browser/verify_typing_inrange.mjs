/**
 * Bound-aware typing check (legacy SPA build). For every tool, each visible number/text input (first MAXINPUTS, default 4) gets a value that lies INSIDE
 * its own min/max (min*1.5 when only a minimum, midpoint when both, 12.5 when unbounded), typed with real key events over the selected content.
 * An input FAILS when the value shown afterwards is not the typed value. This catches handlers that apply a lower bound on every keystroke
 * (typing 150 into a min-100 field yields 10050), which the event-object bug used to hide.
 * Usage: BASE=http://127.0.0.1:5299 [IDS=a,b] [WORKERS=3] node verify_typing_inrange.mjs out.json
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';
const BASE = process.env.BASE || 'http://127.0.0.1:5299'; const MAXIN = +(process.env.MAXINPUTS || 4); const W = +(process.env.WORKERS || 3);
const root = fileURLToPath(new URL('../../../', import.meta.url));
const ids = process.env.IDS ? process.env.IDS.split(',') : JSON.parse(fs.readFileSync(root + 'scripts/dev/tool-ids.json', 'utf8'));
const out = process.argv[2]; const q = [...ids]; const res = {};
const ROOT = `document.querySelector('main .space-y-12 > *:first-child')`;
const ALL = `[...${ROOT}.querySelectorAll('input')].filter((i) => ['number','text'].includes(i.type) && !i.disabled && !i.readOnly && i.getBoundingClientRect().width > 0)`;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);
const target = (a) => { const min = a.min !== '' ? +a.min : null, max = a.max !== '' ? +a.max : null; return min !== null ? (max !== null ? Math.round(((min + max) / 2) * 10) / 10 : Math.round(min * 1.5 * 10) / 10) : (max !== null ? Math.round((max / 2) * 10) / 10 : 12.5); };
async function w() { let p = await openPage(); while (q.length) { const id = q.shift(); try {
  await withTimeout(p.goto(`${BASE}/tools/${id}`, 600), 40000); let attrs = null; for (let i = 0; i < 14 && attrs === null; i++) { attrs = await p.evalJs(`(() => { if (!${ROOT}) return null; return ${ALL}.slice(0, ${MAXIN}).map((e) => ({ min: e.min, max: e.max, type: e.type })); })()`).catch(() => null); if (attrs === null) await p.sleep(300); }
  const r = { inputs: (attrs || []).length, fails: [] };
  for (let k = 0; k < r.inputs; k++) { const a = attrs[k]; if (a.type === 'text') continue; const T = target(a);
    await p.evalJs(`(() => { const e = ${ALL}[${k}]; e.focus(); e.select(); })()`);
    for (const ch of String(T)) { await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); }
    await p.sleep(70); const v = await p.evalJs(`${ALL}[${k}].value`); if (!(v !== '' && Number(v) === T)) r.fails.push({ input: k, min: a.min, max: a.max, typed: T, got: v }); }
  res[id] = r; if (Object.keys(res).length % 25 === 0) console.log('progress', Object.keys(res).length, '/', ids.length);
} catch (e) { res[id] = { fatal: String(e.message) }; try { await p.close(); } catch {} p = await openPage(); } } try { await p.close(); } catch {} }
await Promise.all(Array.from({ length: W }, w));
fs.writeFileSync(out, JSON.stringify(res));
const v = Object.entries(res).filter(([, x]) => !x.fatal);
console.log(`tools ${v.length}/${ids.length} | with number inputs ${v.filter(([, x]) => x.inputs).length} | tools with an in-range value that cannot be typed: ${v.filter(([, x]) => x.fails.length).length} (${v.reduce((s, [, x]) => s + x.fails.length, 0)} inputs) | fatal ${Object.values(res).filter((x) => x.fatal).length}`);
process.exit(0);
