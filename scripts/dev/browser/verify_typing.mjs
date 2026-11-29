/**
 * Real-typing verification (legacy SPA build). For every tool, each visible number/text input (first MAXINPUTS, default 6) is focused, its content selected,
 * and "12.5" is typed with real key events (CDP Input.dispatchKeyEvent), then cleared (select all + Backspace) and "0.5" typed.
 * Reports per tool: inputs where typing over the selection does not give 12.5 (BROKEN), inputs where Backspace-then-type leaves residue (e.g. 112.5),
 * inputs that cannot be emptied, inputs that do not accept 0.5, and whether the visible output changed (the tool recomputed).
 * Usage: BASE=http://127.0.0.1:5299 node verify_typing.mjs out.json   (IDS=a,b limits; WORKERS=3)
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';
const BASE = process.env.BASE || 'http://127.0.0.1:5299';
const MAXIN = +(process.env.MAXINPUTS || 6);
const FAST = process.env.MODES === 'replace'; // only the select-and-type check (about 4x faster)
const root = fileURLToPath(new URL('../../../', import.meta.url));
const ids = process.env.IDS ? process.env.IDS.split(',') : JSON.parse(fs.readFileSync(root + 'scripts/dev/tool-ids.json', 'utf8'));
const out = process.argv[2]; const W = +(process.env.WORKERS || 3); const q = [...ids]; const res = {};
const ROOT = `document.querySelector('main .space-y-12 > *:first-child')`;
const LIST = `(() => { const r = ${ROOT}; if (!r) return null; return [...r.querySelectorAll('input')].filter((i) => ['number','text'].includes(i.type) && !i.disabled && !i.readOnly && i.getBoundingClientRect().width > 0).slice(0, ${MAXIN}).map((_, k) => k).length; })()`;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);
const SEL = (k) => `[...${ROOT}.querySelectorAll('input')].filter((i) => ['number','text'].includes(i.type) && !i.disabled && !i.readOnly && i.getBoundingClientRect().width > 0)[${k}]`;
const key = (p, o) => p.send('Input.dispatchKeyEvent', o);
// mode "replace": select the content and type over it (what most visitors do); mode "clear": Backspace first, then type
async function typeInto(p, k, text, mode) {
  await p.evalJs(`(() => { const el = ${SEL(k)}; el.focus(); el.select && el.select(); return true; })()`);
  if (mode === 'clear') { await key(p, { type: 'keyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 }); await key(p, { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 }); }
  const afterClear = mode === 'clear' ? await p.evalJs(`${SEL(k)}.value`) : null;
  for (const ch of text) { await key(p, { type: 'keyDown', key: ch, text: ch }); await key(p, { type: 'keyUp', key: ch }); }
  await p.sleep(80);
  return { value: await p.evalJs(`${SEL(k)}.value`), afterClear };
}
const num = (v, x) => v !== '' && Number(v) === x;
async function w() { let p = await openPage(); while (q.length) { const id = q.shift(); try {
  await withTimeout(p.goto(`${BASE}/tools/${id}`, 600), 40000); let n = null; for (let i = 0; i < 14 && n === null; i++) { n = await p.evalJs(LIST).catch(() => null); if (n === null) await p.sleep(300); }
  const r = { inputs: n || 0, replaceFail: [], clearResidue: [], cannotEmpty: [], clampHalf: [], outputChanged: false };
  const before = await p.evalJs(`(${ROOT}||{}).innerText||''`);
  for (let k = 0; k < (n || 0); k++) {
    const a = await typeInto(p, k, '12.5', 'replace'); if (!num(a.value, 12.5)) r.replaceFail.push(`#${k}:${a.value}`);
    if (FAST) continue;
    const h = await typeInto(p, k, '0.5', 'replace'); if (!num(h.value, 0.5)) r.clampHalf.push(`#${k}:${h.value}`);
    const c2 = await typeInto(p, k, '12.5', 'clear'); if (c2.afterClear !== '') r.cannotEmpty.push(`#${k}:${c2.afterClear}`); if (!num(c2.value, 12.5)) r.clearResidue.push(`#${k}:${c2.value}`);
    await typeInto(p, k, '12.5', 'replace');
  }
  r.outputChanged = (await p.evalJs(`(${ROOT}||{}).innerText||''`)) !== before; res[id] = r; if (Object.keys(res).length % 10 === 0) console.log('progress', Object.keys(res).length, '/', ids.length);
} catch (e) { res[id] = { fatal: String(e.message) }; try { await p.close(); } catch {} p = await openPage(); } } try { await p.close(); } catch {} }
await Promise.all(Array.from({ length: W }, w));
fs.writeFileSync(out, JSON.stringify(res));
const v = Object.entries(res).filter(([, x]) => !x.fatal); const c = (f) => v.filter(([, x]) => f(x)).length;
console.log(`tools ${v.length}/${ids.length} | with inputs ${c((x) => x.inputs)} | typing over the selection FAILS: ${c((x) => x.replaceFail.length)} | clear-then-type leaves residue: ${c((x) => x.clearResidue.length)} | cannot be emptied: ${c((x) => x.cannotEmpty.length)} | 0.5 not accepted: ${c((x) => x.clampHalf.length)} | output recomputed: ${c((x) => x.outputChanged)} | fatal ${Object.values(res).filter((x) => x.fatal).length}`);
process.exit(0);
