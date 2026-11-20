/**
 * Behaviour parity beyond text inputs: for ALL 511 tools and ALL 32 games, in the Astro build and the legacy build, this
 *  - installs stubs (clipboard, downloads/object URLs, print, window.open, alert/confirm/prompt, error counter),
 *  - fills inputs with a deterministic vector, uploads a small synthetic file into every <input type=file>,
 *  - clicks every enabled <button> inside the tool/game once, in DOM order (max 14), recording text size/hash and side effects,
 *  - sends keyboard input (Tab, Enter, Space, arrows, Escape), checks canvases for drawn pixels, lets timers run for 1.2 s.
 * Then it compares both builds step by step. A step that differs is re-run on the Astro side to separate real differences
 * from randomness/time (self-diff). Output is resumable JSON.
 *
 * Usage: node scripts/dev/browser/smoke_actions.mjs out.json   (env: ASTRO_URL, LEGACY_URL, WORKERS=4, LIMIT=n, ONLY=tools|games)
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';

const ASTRO = process.env.ASTRO_URL || 'http://127.0.0.1:4399';
const LEGACY = process.env.LEGACY_URL || 'http://127.0.0.1:5199';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const out = process.argv[2];
const WORKERS = +(process.env.WORKERS || 4);
const LIMIT = +(process.env.LIMIT || 0);
const ONLY = process.env.ONLY || '';
const tools = JSON.parse(fs.readFileSync(root + 'astro/registry/tool-registry.generated.json', 'utf8')).tools.map((t) => 'tool:' + t.id);
const games = JSON.parse(fs.readFileSync(root + 'astro/registry/game-registry.generated.json', 'utf8')).games.map((g) => 'game:' + g.id);
let all = ONLY === 'tools' ? tools : ONLY === 'games' ? games : [...games, ...tools];
if (process.env.KEYS) all = process.env.KEYS.split(',');
if (LIMIT) all = all.filter((_, i) => i % Math.ceil(all.length / LIMIT) === 0);
const withTimeout = (p, ms, label) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + label)), ms))]);

const urlFor = (side, key) => {
  const [kind, id] = key.split(':');
  if (kind === 'tool') return `${side === 'astro' ? ASTRO : LEGACY}/tools/${id}`;
  return side === 'astro' ? `${ASTRO}/mind/${id}` : `${LEGACY}/mind?game=${id}`;
};
const ROOT = (side, key) => {
  const isTool = key.startsWith('tool:');
  if (side === 'astro') return isTool ? `document.querySelector('[data-tool-island]')` : `document.querySelector('[data-game-island]')`;
  return `document.querySelector('main .space-y-12 > *:first-child')`;
};

const STUBS = `(() => {
  const fx = window.__fx = { clip: [], dl: [], print: 0, open: [], dialogs: 0, errors: 0, blobs: [] };
  addEventListener('error', () => fx.errors++); addEventListener('unhandledrejection', () => fx.errors++);
  try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { fx.clip.push(String(t).slice(0, 80)); return Promise.resolve(); }, readText: () => Promise.resolve('pasted text 123'), write: () => Promise.resolve() } }); } catch (e) {}
  const ec = document.execCommand.bind(document); document.execCommand = (c) => { if (c === 'copy') { fx.clip.push('[execCommand copy]'); return true; } return ec(c); };
  window.print = () => { fx.print++; };
  window.open = (u) => { fx.open.push(String(u).slice(0, 60)); return null; };
  window.alert = () => { fx.dialogs++; }; window.confirm = () => { fx.dialogs++; return true; }; window.prompt = () => { fx.dialogs++; return 'x'; };
  const cu = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { fx.blobs.push((b && b.type || '') + ':' + (b && b.size > 0 ? 'nonempty' : 'empty')); return cu(b); };
  const ac = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { fx.dl.push(this.download); return; } return ac.call(this); };
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[download]'); if (a) { fx.dl.push(a.download); e.preventDefault(); } }, true);
  window.addEventListener('beforeunload', (e) => { e.preventDefault(); });
})()`;

const run = (side, key, p) => `(async () => {
  const root = ${ROOT(side, key)}; if (!root) return { fatal: 'no root' };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const norm = (s) => (s || '').replace(/\\s+/g, ' ').trim();
  const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  const state = () => { const t = norm(root.innerText); const fx = window.__fx; return { txt: t.slice(0, 700), len: t.length, h: hash(t), clip: fx.clip.length, dl: fx.dl.join('|'), print: fx.print, open: fx.open.length, dialogs: fx.dialogs, errors: fx.errors, blobs: fx.blobs.join('|') }; };
  const set = (el, val) => { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); d.set.call(el, String(val)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  const steps = [];
  // 1. inputs
  let ni = 0; for (const el of root.querySelectorAll('input, textarea, select')) { if (el.disabled || el.readOnly) continue; if (el.tagName === 'SELECT') { if (el.options.length > 1) { el.selectedIndex = 1; el.dispatchEvent(new Event('change', { bubbles: true })); } continue; } const t = (el.type || 'text').toLowerCase(); if (t === 'number' || t === 'range') set(el, 10 + 3 * ni++); else if (['text', 'textarea', 'search', 'email', 'url'].includes(t)) set(el, 'QuickForma sample text 123.'); }
  await sleep(200); steps.push({ k: 'inputs', ...state() });
  // 2. file inputs
  const files = [...root.querySelectorAll('input[type=file]')];
  for (const f of files) { try { const dt = new DataTransfer(); dt.items.add(new File(['name,value\\nalpha,1\\nbeta,2\\n'], 'sample.csv', { type: 'text/csv' })); f.files = dt.files; f.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} }
  if (files.length) { await sleep(400); steps.push({ k: 'file', ...state() }); }
  // 3. buttons
  const label = (b) => norm(b.innerText || b.getAttribute('aria-label') || b.title || '').slice(0, 30);
  const SKIP = /\\b(back|exit|leave|home|all games|quit|close|return)\\b/i;
  const usable = () => [...root.querySelectorAll('button')].filter((b) => !b.disabled && !SKIP.test(label(b)));
  const count = usable().length;
  for (let i = 0; i < Math.min(count, 14); i++) {
    const list = usable(); const b = list[i]; if (!b) break;
    try { b.click(); } catch (e) { steps.push({ k: 'btn:' + i, err: 1 }); continue; }
    await sleep(180); steps.push({ k: 'btn:' + i + ':' + label(b), ...state() });
  }
  // 4. keyboard
  for (const key of ['Tab', 'Enter', ' ', 'ArrowRight', 'ArrowDown', 'Escape']) { const tgt = document.activeElement || root; for (const type of ['keydown', 'keyup']) tgt.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true })); await sleep(60); }
  steps.push({ k: 'keys', ...state() });
  // 5. timers: let intervals/timeouts run
  await sleep(1200); steps.push({ k: 'timers', ...state() });
  const canvases = [...root.querySelectorAll('canvas')]; let drawn = 0;
  for (const c of canvases) { try { const d = c.getContext('2d').getImageData(0, 0, Math.min(c.width, 200), Math.min(c.height, 200)).data; for (let i = 3; i < d.length; i += 4) if (d[i]) { drawn++; break; } } catch (e) {} }
  return { steps, buttons: count, files: files.length, canvases: canvases.length, canvasDrawn: drawn };
})()`;

async function runSide(p, side, key) {
  await p.goto(urlFor(side, key), side === 'astro' ? 600 : 400);
  for (let i = 0; i < 20; i++) { const ok = await p.evalJs(`!!(${ROOT(side, key)}) && (${ROOT(side, key)}.innerText||'').length > 20`); if (ok) break; await p.sleep(250); }
  await p.evalJs(STUBS);
  return await p.evalJs(run(side, key, p));
}

const strip = (x) => { const { txt, ...rest } = x; return rest; };
const same = (a, b) => JSON.stringify(strip(a)) === JSON.stringify(strip(b));
// Compare two runs step by step. Text hashes are compared too; side effects always.
function diffRuns(a, b) {
  const d = [];
  if (a.fatal || b.fatal) return [`fatal ${a.fatal || ''}/${b.fatal || ''}`];
  for (const f of ['buttons', 'files', 'canvases']) if (a[f] !== b[f]) d.push(`${f} ${a[f]} vs ${b[f]}`);
  if ((a.canvasDrawn > 0) !== (b.canvasDrawn > 0)) d.push(`canvasDrawn ${a.canvasDrawn} vs ${b.canvasDrawn}`);
  const n = Math.max(a.steps.length, b.steps.length);
  for (let i = 0; i < n; i++) { const x = a.steps[i], y = b.steps[i]; if (!x || !y) { d.push(`step ${i} missing`); continue; } if (!same(x, y)) d.push(`${x.k}: ${['len', 'h', 'clip', 'dl', 'print', 'open', 'dialogs', 'errors', 'blobs'].filter((f) => x[f] !== y[f]).join(',')}`); }
  return d;
}

const results = (() => { try { return JSON.parse(fs.readFileSync(out, 'utf8')); } catch { return {}; } })();
const queue = all.filter((k) => !results[k] || results[k].fatal);
console.log('to test:', queue.length, 'of', all.length);

const open = async () => { for (let i = 0; i < 20; i++) { try { return await openPage(); } catch { await new Promise((r) => setTimeout(r, 3000)); } } throw new Error('browser unreachable'); };
async function worker() {
  let p = await open();
  while (queue.length) {
    const key = queue.shift(); let r;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const a = await withTimeout(runSide(p, 'astro', key), 60000, 'astro ' + key);
        const l = await withTimeout(runSide(p, 'legacy', key), 60000, 'legacy ' + key);
        r = { key, diff: diffRuns(a, l), selfDiff: [], buttons: [a.buttons, l.buttons], files: a.files, canvases: a.canvases, astroErrors: a.steps?.at(-1)?.errors ?? null, legacyErrors: l.steps?.at(-1)?.errors ?? null };
        if (r.diff.length) {
          const again = await withTimeout(runSide(p, 'astro', key), 60000, 'astro-again ' + key);
          r.selfDiff = diffRuns(a, again);
          r.real = r.diff.filter((d) => !r.selfDiff.some((s) => s.split(': ')[0] === d.split(': ')[0] && d.includes(': ')));
          r.sample = { astro: a.steps, legacy: l.steps };
        } else r.real = [];
        break;
      } catch (e) { r = { key, fatal: String(e.message).slice(0, 120) }; try { await p.close(); } catch { /* reopen */ } p = await open(); }
    }
    results[key] = r;
    const n = Object.keys(results).length; if (n % 20 === 0) { fs.writeFileSync(out, JSON.stringify(results)); console.log('progress', n, '/', all.length); }
  }
  try { await p.close(); } catch { /* ignore */ }
}

const t0 = Date.now();
await Promise.all(Array.from({ length: WORKERS }, worker));
fs.writeFileSync(out, JSON.stringify(results));
const v = Object.values(results);
console.log(`done in ${Math.round((Date.now() - t0) / 1000)}s | tested ${v.length} | fatal ${v.filter((r) => r.fatal).length} | with real differences ${v.filter((r) => r.real?.length).length} | nondeterministic only ${v.filter((r) => r.diff?.length && !r.real?.length).length}`);
