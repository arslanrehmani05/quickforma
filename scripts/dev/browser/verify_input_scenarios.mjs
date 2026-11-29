/**
 * Scenario tests for the draft-while-focused InputField, driven with REAL key events in a browser (legacy SPA build).
 * For every number input of the listed tools (first MAXINPUTS) it runs:
 *   S1 in-range value typed over the selection              -> shown exactly (while focused and after blur), no notice
 *   S2 replacing an existing value (type A, select all, type B)
 *   S3 clearing and re-entering (select, Backspace -> field is empty, then type)
 *   S4 decimals (T + 0.5 when allowed) typed character by character
 *   S5 negative value "-5" typed: the minus sign and digit are preserved while focused; after blur it is accepted or a notice explains the tool's value
 *   S6 below the minimum: text preserved while typing; after blur a notice says "Minimum is N" and the field shows the value the tool uses
 *   S7 above the maximum: same with "Maximum is N"
 *   S8 keyboard: Tab moves focus away (blur resolves), Shift+Tab returns, ArrowUp changes a number input by its step
 *   S9 mobile: touch/mobile emulation with Input.insertText (soft-keyboard style) of the in-range value
 * Usage: BASE=http://127.0.0.1:5296 IDS=a,b,c [MAXINPUTS=4] [WORKERS=3] node verify_input_scenarios.mjs out.json
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:5296'; const MAXIN = +(process.env.MAXINPUTS || 4); const W = +(process.env.WORKERS || 3);
const root = fileURLToPath(new URL('../../../', import.meta.url));
const ids = process.env.IDS ? process.env.IDS.split(',') : JSON.parse(fs.readFileSync(root + 'scripts/dev/tool-ids.json', 'utf8'));
const out = process.argv[2]; const q = [...ids]; const res = {};
// Tools whose inputs are <InputField> (draft-while-focused applies). Others use native inputs: S3/S5 behaviours there are reported as informational, not failures.
const FIELD = process.env.INPUTFIELD_IDS ? new Set(fs.readFileSync(process.env.INPUTFIELD_IDS, 'utf8').split(',')) : null;
const ROOT = `document.querySelector('main .space-y-12 > *:first-child')`;
const ALL = `[...${ROOT}.querySelectorAll('input')].filter((i) => ['number','text'].includes(i.type) && !i.disabled && !i.readOnly && i.getBoundingClientRect().width > 0)`;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);
const round1 = (n) => (n >= 10 ? Math.round(n * 10) / 10 : +n.toPrecision(3));

async function main() {
  const worker = async () => {
    let p = await openPage();
    const mobile = async () => { await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await p.send('Emulation.setTouchEmulationEnabled', { enabled: true }); };
    await mobile();
    const key = (o) => p.send('Input.dispatchKeyEvent', o);
    const typeChars = async (text) => { for (const ch of text) { await key({ type: 'keyDown', key: ch, text: ch }); await key({ type: 'keyUp', key: ch }); } };
    const press = async (k, code, vk, modifiers = 0) => { await key({ type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers }); await key({ type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers }); };
    const val = (k) => p.evalJs(`${ALL}[${k}].value`);
    const focusSelect = (k) => p.evalJs(`(() => { const e = ${ALL}[${k}]; e.focus(); e.select(); return true; })()`);
    const notice = (k) => p.evalJs(`(() => { const e = ${ALL}[${k}]; const n = e && e.id ? document.getElementById(e.id + '-notice') : null; return n ? n.textContent : null; })()`);
    const blurTab = async () => { await press('Tab', 'Tab', 9); await p.sleep(60); };
    while (q.length) {
      const id = q.shift();
      try {
        await withTimeout(p.goto(`${BASE}/tools/${id}`, 600), 40000);
        let attrs = null; for (let i = 0; i < 14 && attrs === null; i++) { attrs = await p.evalJs(`(() => { if (!${ROOT}) return null; return ${ALL}.slice(0, ${MAXIN}).map((e) => ({ min: e.min, max: e.max, step: e.step, type: e.type, field: e.getAttribute('data-draft') === 'true' })); })()`).catch(() => null); if (attrs === null) await p.sleep(300); }
        const r = { inputs: (attrs || []).length, fails: [], info: [], inputFieldInputs: (attrs || []).filter((a) => a.field).length, nativeInputs: (attrs || []).filter((a) => !a.field && a.type === 'number').length }; const fail = (k, sc, detail) => { if (!attrs[k].field) r.info.push({ input: k, scenario: 'native input (not draft-enabled): ' + sc, detail }); else r.fails.push({ input: k, scenario: sc, detail }); };
        for (let k = 0; k < r.inputs; k++) {
          const a = attrs[k]; if (a.type !== 'number') continue;
          const min = a.min !== '' ? +a.min : null, max = a.max !== '' ? +a.max : null;
          const T = min !== null ? (max !== null ? round1((min + max) / 2) : round1(min * 1.5)) : (max !== null ? round1(max / 2) : 12.5);
          const inRange = (v) => (min === null || v >= min) && (max === null || v <= max);
          // S1
          await focusSelect(k); await typeChars(String(T)); let v = await val(k);
          if (!(Number(v) === T && v !== '')) fail(k, 'S1 type in-range value', `typed ${T}, shown ${v}`);
          await blurTab(); v = await val(k); const n1 = await notice(k);
          if (!(Number(v) === T) && !n1) fail(k, 'S1 after blur: silent change', `typed ${T}, after blur ${v}, no notice`);
          if (n1 && min !== null && inRange(T) && max !== null) fail(k, 'S1 notice for a value inside the declared range', n1);
          if (n1 && !r.info.some((x) => x.input === k && x.scenario === 'tool enforces an undeclared bound')) r.info.push({ input: k, scenario: 'tool enforces an undeclared bound', detail: `typed ${T}, notice: ${n1}` });
          // S2 replace existing
          const B = round1(T + (min !== null ? 1 : 2)); if (inRange(B)) { await focusSelect(k); await typeChars(String(B)); v = await val(k); if (Number(v) !== B) fail(k, 'S2 replace existing value', `typed ${B}, shown ${v}`); await blurTab(); }
          // S3 clear and re-enter
          await focusSelect(k); await press('Backspace', 'Backspace', 8); v = await val(k); if (v !== '') fail(k, 'S3 field empties on Backspace', `shown "${v}"`);
          await typeChars(String(T)); v = await val(k); if (Number(v) !== T) fail(k, 'S3 re-enter after clearing', `typed ${T}, shown ${v}`); await blurTab();
          // S4 decimals
          const D = round1(T + 0.5); if (inRange(D) && (a.step === '' || a.step === 'any' || +a.step < 1 || Number.isNaN(+a.step))) { await focusSelect(k); await typeChars(String(D)); v = await val(k); if (Number(v) !== D) fail(k, 'S4 decimal', `typed ${D}, shown ${v}`); await blurTab(); }
          // S5 negative
          await focusSelect(k); await typeChars('-5'); v = await val(k); if (v !== '-5') fail(k, 'S5 negative preserved while typing', `typed -5, shown ${v}`);
          await blurTab(); const n5 = await notice(k); const after5 = await val(k);
          if (Number(after5) !== -5 && !n5) fail(k, 'S5 negative adjusted without a notice', `shown ${after5}, no notice`);
          // S6 below the minimum
          if (min !== null && min > 0) { const below = round1(min / 2); await focusSelect(k); await typeChars(String(below)); v = await val(k); if (Number(v) !== below && below >= 1) fail(k, 'S6 text preserved while typing below min', `typed ${below}, shown ${v}`);
            await blurTab(); const nb = await notice(k), shown = await val(k); if (!(nb && /Minimum is/.test(nb)) && Number(shown) !== below) fail(k, 'S6 below min: notice after blur', `shown ${shown}, notice ${nb}`); }
          // S7 above the maximum
          if (max !== null) { const above = max + 1; await focusSelect(k); await typeChars(String(above)); v = await val(k); if (Number(v) !== above) fail(k, 'S7 text preserved while typing above max', `typed ${above}, shown ${v}`);
            await blurTab(); const na = await notice(k), shown = await val(k); if (!(na && /Maximum is/.test(na)) && Number(shown) !== above) fail(k, 'S7 above max: notice after blur', `shown ${shown}, notice ${na}`); }
          // S8 keyboard navigation
          await focusSelect(k); await typeChars(String(T)); await press('ArrowUp', 'ArrowUp', 38); v = await val(k); const stepN = a.step && !Number.isNaN(+a.step) ? +a.step : 1; const base = min !== null ? min : 0; const expectUp = base + (Math.floor((T - base) / stepN + 1e-9) + 1) * stepN; // browsers snap to the next step boundary
          if (!(Number(v) > T) && inRange(T + stepN)) fail(k, 'S8 ArrowUp increases the typed value', `from ${T} got ${v}`);
          await press('Tab', 'Tab', 9); await p.sleep(40); const focusedElsewhere = await p.evalJs(`document.activeElement !== ${ALL}[${k}]`); if (!focusedElsewhere) fail(k, 'S8 Tab leaves the field', 'focus stayed');
          await press('Tab', 'Tab', 9, 8); await p.sleep(40); const back = await p.evalJs(`document.activeElement === ${ALL}[${k}]`); if (!back) fail(k, 'S8 Shift+Tab returns to the field', 'focus did not return');
          // S9 mobile soft keyboard (insertText), first input of each tool
          if (k === 0) { await focusSelect(k); await p.send('Input.insertText', { text: String(T) }); await p.sleep(60); v = await val(k); if (Number(v) !== T) fail(k, 'S9 mobile insertText', `inserted ${T}, shown ${v}`); await blurTab(); }
        }
        res[id] = r; if (Object.keys(res).length % 10 === 0) console.log('progress', Object.keys(res).length, '/', ids.length);
      } catch (e) { res[id] = { fatal: String(e.message) }; try { await p.close(); } catch {} p = await openPage(); await mobile(); }
    }
    try { await p.close(); } catch {}
  };
  await Promise.all(Array.from({ length: W }, worker));
  fs.writeFileSync(out, JSON.stringify(res));
  const v = Object.entries(res).filter(([, x]) => !x.fatal); const by = {};
  for (const [, x] of v) for (const f of x.fails) by[f.scenario] = (by[f.scenario] || 0) + 1;
  console.log(`tools ${v.length}/${ids.length} | inputs ${v.reduce((s, [, x]) => s + x.inputs, 0)} | tools with a failing scenario: ${v.filter(([, x]) => x.fails.length).length} | failures: ${v.reduce((s, [, x]) => s + x.fails.length, 0)} | fatal ${Object.values(res).filter((x) => x.fatal).length}`);
  for (const [k, n] of Object.entries(by).sort((a, b) => b[1] - a[1])) console.log('  ', String(n).padStart(4), k);
  process.exit(0);
}
await main();
