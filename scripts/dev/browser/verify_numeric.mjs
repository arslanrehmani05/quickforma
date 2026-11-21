/**
 * Numeric verification runner (Stage 90-100). For every tests/numeric/<tool-id>.mjs case file it drives the REAL tool in the Astro build
 * (inputs set by visible label text, selects by option text), reads the number that follows an output label, and compares it with an
 * INDEPENDENT reference value (computed in the case file from the cited formula/source, never from the component's code).
 * Usage: ASTRO_URL=http://127.0.0.1:4399 [LEGACY=1] node scripts/dev/browser/verify_numeric.mjs [toolId ...] [--json out.json]
 * Case file (ESM default export): { id, tier, sources: [...], cases: [{ name, inputs: {label: value|optionText}, expect: [{ near, value, tol }] , note? }] }
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openPage } from './cdp.mjs';

const LEGACY = process.env.LEGACY === '1'; // target a legacy (production-style Vite SPA) build instead of the Astro build
const A = process.env.ASTRO_URL || 'http://127.0.0.1:4399';
const ROOT_SEL = LEGACY ? "main .space-y-12 > *:first-child" : '[data-tool-island]';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const dir = path.join(root, 'tests/numeric');
const ji = process.argv.indexOf('--json');
const want = process.argv.slice(2).filter((a, i, arr) => !a.startsWith('--') && arr[i - 1] !== '--json');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mjs') && !f.startsWith('_') && (!want.length || want.includes(f.replace('.mjs', ''))));

const BROWSER = `(() => {
  const root = document.querySelector(${JSON.stringify(ROOT_SEL)});
  const norm = (s) => (s || '').replace(/\\s+/g, ' ').trim().toLowerCase();
  window.__qf = {
    controlFor(labelText) {
      const t = norm(labelText);
      const labels = [...root.querySelectorAll('label')].filter((l) => norm(l.textContent).includes(t));
      for (const l of labels) {
        let c = l.htmlFor && document.getElementById(l.htmlFor); if (c) return c;
        c = l.querySelector('input,select,textarea'); if (c) return c;
        let p = l.parentElement; for (let i = 0; i < 3 && p; i++, p = p.parentElement) { c = p.querySelector('input,select,textarea'); if (c) return c; }
      }
      return null;
    },
    set(labelText, value) {
      const el = this.controlFor(labelText); if (!el) return 'NO CONTROL: ' + labelText;
      if (el.tagName === 'SELECT') { const opt = [...el.options].find((o) => norm(o.text).includes(norm(String(value))) || o.value === String(value)); if (!opt) return 'NO OPTION ' + value + ' in ' + labelText; el.value = opt.value; el.dispatchEvent(new Event('change', { bubbles: true })); return 'ok'; }
      const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); d.set.call(el, String(value));
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return 'ok';
    },
    text() { return (root.innerText || '').replace(/\\s+/g, ' '); },
    numberAfter(label, nth = 0) {
      const t = this.text(); const lower = t.toLowerCase(); const needle = label.toLowerCase(); let idx = -1; for (let i = 0; i <= nth; i++) { idx = lower.indexOf(needle, idx + 1); if (idx < 0) return null; }
      const m = /[-+]?\\$?\\s*-?[\\d][\\d,]*(?:\\.\\d+)?/.exec(t.slice(idx + needle.length, idx + needle.length + 90)); if (!m) return null;
      return parseFloat(m[0].replace(/[$,\\s+]/g, ''));
    },
  };
  return true; })()`;

const results = [];
const p = await openPage();
for (const f of files) {
  const spec = (await import(pathToFileURL(path.join(dir, f)).href + '?t=' + Date.now())).default;
  const tool = { id: spec.id, tier: spec.tier, sources: spec.sources, cases: [], passed: 0, failed: 0 };
  for (const c of spec.cases) {
    await p.goto(`${A}/tools/${spec.id}`, 500);
    for (let i = 0; i < 20; i++) { if (await p.evalJs(`!!document.querySelector(${JSON.stringify(ROOT_SEL)}) && document.querySelector(${JSON.stringify(ROOT_SEL)}).innerText.length > 30`)) break; await p.sleep(250); }
    await p.evalJs(BROWSER);
    const log = [];
    for (const [label, value] of Object.entries(c.inputs)) { const r = await p.evalJs(`__qf.set(${JSON.stringify(label)}, ${JSON.stringify(value)})`); if (r !== 'ok') log.push(r); await p.sleep(40); }
    await p.sleep(250);
    const checks = [];
    for (const e of c.expect) {
      const got = await p.evalJs(`__qf.numberAfter(${JSON.stringify(e.near)}, ${e.nth ?? 0})`);
      const tol = e.tol ?? 0.01; const ok = got !== null && Math.abs(got - e.value) <= tol;
      checks.push({ near: e.near, expected: +e.value.toFixed(4), got, tol, ok });
    }
    const textContains = [];
    for (const s of c.contains ?? []) { const t = await p.evalJs('__qf.text()'); textContains.push({ s, ok: t.toLowerCase().includes(s.toLowerCase()) }); }
    const ok = !log.length && checks.every((x) => x.ok) && textContains.every((x) => x.ok);
    tool.cases.push({ name: c.name, ok, setupErrors: log, checks, textContains, note: c.note });
    ok ? tool.passed++ : tool.failed++;
  }
  results.push(tool);
  console.log(`${spec.id.padEnd(46)} ${tool.passed}/${tool.cases.length} cases pass`);
  for (const c of tool.cases.filter((x) => !x.ok)) console.log(`   FAIL "${c.name}"`, c.setupErrors.join('; '), c.checks.filter((x) => !x.ok).map((x) => `${x.near}: expected ${x.expected}, got ${x.got}`).join(' | '), c.textContains.filter((x) => !x.ok).map((x) => `missing text "${x.s}"`).join(' | '));
}
if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(results, null, 1));
await p.close(); process.exit(0);
