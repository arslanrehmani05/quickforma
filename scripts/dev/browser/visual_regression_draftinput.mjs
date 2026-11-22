/**
 * Visual / layout / accessibility / keyboard regression evidence for the tools converted to <DraftInput> (or InputField draft mode),
 * comparing the PRODUCTION build (baseline) with the HOTFIX build in a real Chrome (CDP), at desktop (1280x900) and mobile (390x844, touch emulation).
 *
 * Usage: BASELINE_DIR=... HOTFIX_DIR=... OUT=... [IDS=a,b] [CHROME=path] node visual_regression_draftinput.mjs
 * Checks per tool and viewport:
 *   R1 at rest: every input has identical rect, computed style and class names in both builds; the tool root has the same height; screenshot pixels identical (sha256 of lossless captures)
 *   R2 no horizontal overflow (document scrollWidth <= viewport width) at rest and with a notice showing
 *   R3 with a validation notice showing (value typed outside its bounds, then Tab away): notice is inside the viewport, overlaps no input, other inputs shift only downwards (reported in px)
 *   R4 accessibility tree: input roles and names identical to baseline; the notice is exposed as a live region (role status, live polite) and the input is aria-invalid and described by it
 *   R5 keyboard: the Tab and Shift+Tab focus sequence through the tool is identical to baseline; the notice is not focusable; the focused input's outline/box-shadow equals baseline
 */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import crypto from 'node:crypto'; import { spawn } from 'node:child_process';
import { openPage } from './cdp.mjs';

const BASELINE_DIR = process.env.BASELINE_DIR, HOTFIX_DIR = process.env.HOTFIX_DIR, OUT = process.env.OUT;
const IDS = (process.env.IDS || 'z-score-calculator,moles-molarity-calculator,stoichiometry-percent-yield-calculator,confidence-interval-calculator,work-energy-power-calculator,hypothesis-test-calculator').split(',');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'; const PORT = 9351;
fs.mkdirSync(OUT, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
function serve(dir, port) {
  return new Promise((res) => { const s = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dir, 'index.html'); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(port, '127.0.0.1', () => res(s)); });
}
const servers = [await serve(BASELINE_DIR, 5401), await serve(HOTFIX_DIR, 5402)];
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${OUT}/.chrome-profile`, '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${PORT}/json/version`); break; } catch { await new Promise(r => setTimeout(r, 250)); } }

const ROOT = `(document.querySelector('main .space-y-12 > *:first-child') || document.querySelector('main'))`;
const MEASURE = `(() => { const root = ${ROOT}; const rr = root.getBoundingClientRect(); const cs = (e) => { const c = getComputedStyle(e); return ['fontSize','fontFamily','fontWeight','lineHeight','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderTopColor','borderTopStyle','borderRadius','height','width','color','backgroundColor','boxShadow','marginTop','marginBottom'].map(k => c[k]).join('|'); };
  const inputs = [...root.querySelectorAll('input')].filter(e => e.type !== 'hidden').map((e, i) => { const r = e.getBoundingClientRect(); return { i, type: e.type, min: e.min, max: e.max, step: e.step, cls: e.className, style: cs(e), x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, label: (e.labels && e.labels[0] ? e.labels[0].textContent.trim() : '') || e.getAttribute('aria-label') || '', draft: e.dataset.draft || '' }; });
  const notices = [...root.querySelectorAll('[role=status]')].map(e => { const r = e.getBoundingClientRect(); return { text: e.textContent.trim(), x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, live: e.getAttribute('aria-live'), tabindex: e.getAttribute('tabindex') }; });
  return { rootX: rr.x + scrollX, rootY: rr.y + scrollY, rootW: rr.width, rootH: rr.height, scrollW: document.documentElement.scrollWidth, innerW: innerWidth, inputs, notices }; })()`;
const FOCUS_ID = `(() => { const root = ${ROOT}; const a = document.activeElement; if (!a || a === document.body) return 'body'; const ins = [...root.querySelectorAll('input,select,button,textarea,a[href],[tabindex]')]; const k = ins.indexOf(a); return k >= 0 ? a.tagName + ':' + (a.type || '') + '#' + k : 'outside:' + a.tagName; })()`;
const FOCUS_STYLE = `(() => { const a = document.activeElement; const c = getComputedStyle(a); return c.outlineStyle + '|' + c.outlineWidth + '|' + c.outlineColor + '|' + c.boxShadow + '|' + c.borderTopColor; })()`;

const key = (p, k, code, vk, mod = 0) => p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod }).then(() => p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod }));
const tab = (p, shift) => key(p, 'Tab', 'Tab', 9, shift ? 8 : 0);
const shot = async (p, m, file, fmt = 'jpeg') => { const clip = { x: Math.max(0, m.rootX - 8), y: Math.max(0, m.rootY - 8), width: Math.min(m.innerW, m.rootW + 16), height: m.rootH + 16, scale: 1 }; const r = await p.send('Page.captureScreenshot', { format: fmt, quality: 70, clip, captureBeyondViewport: true }); const buf = Buffer.from(r.data, 'base64'); if (file) fs.writeFileSync(path.join(OUT, file), buf); return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16); };
const axSummary = async (p) => { const { nodes } = await p.send('Accessibility.getFullAXTree'); const get = (n, name) => n.properties?.find(x => x.name === name)?.value?.value; const inputs = nodes.filter(n => !n.ignored && ['spinbutton', 'textbox', 'searchbox', 'slider', 'combobox'].includes(n.role?.value)).map(n => `${n.role.value}:${n.name?.value || ''}`);
  const status = nodes.filter(n => !n.ignored && n.role?.value === 'status').map(n => ({ text: (n.name?.value || '') || nodes.filter(c => c.parentId === n.nodeId).map(c => c.name?.value).join(' '), live: get(n, 'live'), atomic: get(n, 'atomic'), relevant: get(n, 'relevant') })); return { inputs, status }; };
async function setViewport(p, mobile) { await p.send('Emulation.setDeviceMetricsOverride', { width: mobile ? 390 : 1280, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile }); await p.send('Emulation.setTouchEmulationEnabled', { enabled: mobile }); }

async function run(base, id, mobile, tag, plan) {
  const p = await openPage(PORT); await p.send('Accessibility.enable'); await setViewport(p, mobile);
  const vp = mobile ? 'mobile' : 'desktop', name = `${id}-${vp}-${tag}`; const r = { build: tag };
  try {
    await p.goto(`${base}/tools/${id}`, 1500); await p.sleep(600);
    r.rest = await p.evalJs(MEASURE); r.restHash = await shot(p, r.rest, null, 'png'); await shot(p, r.rest, `${name}-1-rest.jpg`); r.axRest = await axSummary(p);
    // keyboard sequence: focus the first input then Tab forward through the tool, then Shift+Tab back
    await p.evalJs(`(() => { const e = ${ROOT}.querySelector('input'); e.focus(); })()`); r.focusStyle = await p.evalJs(FOCUS_STYLE);
    r.tabSeq = [await p.evalJs(FOCUS_ID)]; const n = r.rest.inputs.length + 3; for (let i = 0; i < n; i++) { await tab(p, false); await p.sleep(40); r.tabSeq.push(await p.evalJs(FOCUS_ID)); }
    r.shiftSeq = []; for (let i = 0; i < 3; i++) { await tab(p, true); await p.sleep(40); r.shiftSeq.push(await p.evalJs(FOCUS_ID)); }
    // validation notice: try each number input with (below minimum, above maximum, cleared) until the tool's own handler adjusts the value and a notice appears.
    // The baseline build repeats the exact attempt the hotfix build found (plan), so both builds see the same keystrokes.
    await p.goto(`${base}/tools/${id}`, 1500); await p.sleep(600);
    const N = r.rest.inputs.length; const attempts = [];
    if (plan) attempts.push(plan); else for (let k = 0; k < N; k++) { const inp = r.rest.inputs[k]; if (inp.type !== 'number' && inp.type !== 'text') continue;
      if (inp.min !== '') attempts.push({ idx: k, how: `typed below minimum (${inp.min})`, val: String(parseFloat(inp.min) - 7) }); if (inp.max !== '') attempts.push({ idx: k, how: `typed above maximum (${inp.max})`, val: String(parseFloat(inp.max) + 100) }); attempts.push({ idx: k, how: 'cleared the field', val: '' }); }
    r.tried = 0; let before = null;
    for (const at of attempts) {
      r.tried++; before = await p.evalJs(MEASURE);
      await p.evalJs(`(() => { const e = [...${ROOT}.querySelectorAll('input')].filter(x => x.type !== 'hidden')[${at.idx}]; e.scrollIntoView({ block: 'center' }); e.focus(); e.select(); })()`);
      if (at.val === '') await key(p, 'Backspace', 'Backspace', 8); else await p.send('Input.insertText', { text: at.val });
      await p.sleep(150); r.typedShown = await p.evalJs(`document.activeElement.value`);
      const focused = await p.evalJs(MEASURE); await shot(p, focused, `${name}-2-focused-typed.jpg`);
      await tab(p, false); await p.sleep(250);
      r.after = await p.evalJs(MEASURE); r.trigger = { idx: at.idx, label: r.rest.inputs[at.idx].label, how: at.how, val: at.val };
      if (plan || r.after.notices.length) break;
    }
    r.before = before; r.plan = r.trigger;
    r.afterShown = await p.evalJs(`[...${ROOT}.querySelectorAll('input')].filter(x => x.type !== 'hidden')[${r.trigger.idx}].value`);
    r.invalid = await p.evalJs(`(() => { const e = [...${ROOT}.querySelectorAll('input')].filter(x => x.type !== 'hidden')[${r.trigger.idx}]; return { ariaInvalid: e.getAttribute('aria-invalid'), describedby: e.getAttribute('aria-describedby'), describedText: e.getAttribute('aria-describedby') ? (document.getElementById(e.getAttribute('aria-describedby')) || {}).textContent || '' : '' }; })()`);
    await shot(p, r.after, `${name}-3-after-blur.jpg`); r.axAfter = await axSummary(p);
  } catch (e) { r.error = String(e.message || e).slice(0, 300); }
  await p.close(); return r;
}

const results = []; const issues = [];
const close = (a, b, t = 0.6) => Math.abs(a - b) <= t;
for (const id of IDS) for (const mobile of [false, true]) {
  const vp = mobile ? 'mobile' : 'desktop'; const fix = await run('http://127.0.0.1:5402', id, mobile, 'hotfix'); const base = await run('http://127.0.0.1:5401', id, mobile, 'baseline', fix.plan);
  const row = { id, viewport: vp, trigger: fix.trigger, baseline: { restHash: base.restHash, error: base.error }, hotfix: { restHash: fix.restHash, error: fix.error }, checks: {} };
  if (base.error || fix.error) { row.checks.error = false; issues.push(`${id} ${vp}: ${base.error || fix.error}`); results.push(row); continue; }
  const C = row.checks;
  // R1
  const sameCount = base.rest.inputs.length === fix.rest.inputs.length; const rectDiffs = []; const styleDiffs = []; const classDiffs = [];
  if (sameCount) base.rest.inputs.forEach((b, i) => { const f = fix.rest.inputs[i]; if (!(close(b.x, f.x) && close(b.y, f.y) && close(b.w, f.w) && close(b.h, f.h))) rectDiffs.push({ i, base: [b.x, b.y, b.w, b.h].map(Math.round), fix: [f.x, f.y, f.w, f.h].map(Math.round) }); if (b.style !== f.style) styleDiffs.push(i); if (b.cls !== f.cls) classDiffs.push(i); });
  C.R1_rest_layout_identical = sameCount && !rectDiffs.length && close(base.rest.rootH, fix.rest.rootH) && close(base.rest.rootW, fix.rest.rootW); row.rectDiffs = rectDiffs;
  C.R1_computed_style_and_classes_identical = sameCount && !styleDiffs.length && !classDiffs.length;
  C.R1_screenshot_pixels_identical_at_rest = base.restHash === fix.restHash;
  row.inputs = fix.rest.inputs.length; row.draftEnabledInputs = fix.rest.inputs.filter(i => i.draft === 'true').length; row.baselineDraftEnabled = base.rest.inputs.filter(i => i.draft === 'true').length;
  // R2
  C.R2_no_horizontal_overflow = fix.rest.scrollW <= fix.rest.innerW + 1 && fix.after.scrollW <= fix.after.innerW + 1;
  // R3
  const nt = fix.after.notices; row.notice = nt.map(n => n.text); const nb = base.after.notices; row.baselineNoticeCount = nb.length;
  const inView = nt.every(n => n.x >= -1 && n.x + n.w <= fix.after.innerW + 1);
  const overlap = []; nt.forEach(n => fix.after.inputs.forEach((i) => { const ox = Math.min(n.x + n.w, i.x + i.w) - Math.max(n.x, i.x), oy = Math.min(n.y + n.h, i.y + i.h) - Math.max(n.y, i.y); if (ox > 1 && oy > 1) overlap.push(i.i); }));
  const shifts = fix.after.inputs.map((i, k) => ({ dy: Math.round((i.y - fix.before.inputs[k].y) * 10) / 10, dx: Math.round((i.x - fix.before.inputs[k].x) * 10) / 10 })); row.maxShiftDown = Math.max(...shifts.map(s => s.dy)); row.minShift = Math.min(...shifts.map(s => s.dy)); row.maxShiftX = Math.max(...shifts.map(s => Math.abs(s.dx)));
  row.noticeHeight = nt.length ? Math.round(nt[0].h) : 0; row.afterRootHeightDelta = Math.round(fix.after.rootH - fix.before.rootH); row.attemptsTried = fix.tried;
  C.R3_notice_in_viewport_no_overlap_only_downward_shift = (nt.length === 0 ? true : inView && !overlap.length) && row.minShift >= -0.6 && row.maxShiftX <= 0.6;
  row.typedWhileFocused = fix.typedShown; row.shownAfterBlur = fix.afterShown; row.baselineShownAfterBlur = base.afterShown;
  // R4
  C.R4_input_roles_and_names_identical = JSON.stringify(base.axRest.inputs) === JSON.stringify(fix.axRest.inputs);
  const st = fix.axAfter.status; row.axStatus = st; C.R4_notice_is_live_region_polite = nt.length === 0 ? null : st.some(s => s.live === 'polite');
  C.R4_input_invalid_and_described_by_notice = nt.length === 0 ? null : fix.invalid.ariaInvalid === 'true' && fix.invalid.describedText.length > 0; row.invalid = fix.invalid;
  // R5
  C.R5_tab_sequence_identical = JSON.stringify(base.tabSeq) === JSON.stringify(fix.tabSeq); C.R5_shift_tab_sequence_identical = JSON.stringify(base.shiftSeq) === JSON.stringify(fix.shiftSeq);
  C.R5_focus_ring_identical = base.focusStyle === fix.focusStyle; C.R5_notice_not_focusable = nt.every(n => n.tabindex === null); row.tabSeq = fix.tabSeq;
  for (const [k, v] of Object.entries(C)) if (v === false) issues.push(`${id} ${vp}: ${k}`);
  results.push(row);
}
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ generated: new Date().toISOString(), baselineDir: BASELINE_DIR, hotfixDir: HOTFIX_DIR, results, issues }, null, 1));
const keys = ['R1_rest_layout_identical', 'R1_computed_style_and_classes_identical', 'R1_screenshot_pixels_identical_at_rest', 'R2_no_horizontal_overflow', 'R3_notice_in_viewport_no_overlap_only_downward_shift', 'R4_input_roles_and_names_identical', 'R4_notice_is_live_region_polite', 'R4_input_invalid_and_described_by_notice', 'R5_tab_sequence_identical', 'R5_shift_tab_sequence_identical', 'R5_focus_ring_identical', 'R5_notice_not_focusable'];
console.log('tool/viewport | ' + keys.map(k => k.split('_')[0] + k.slice(k.indexOf('_'), k.indexOf('_') + 12)).join(' | '));
for (const r of results) console.log(`${r.id} ${r.viewport}: ` + keys.map(k => r.checks[k] === undefined ? '?' : r.checks[k] === null ? '-' : r.checks[k] ? 'ok' : 'FAIL').join(' ') + `  notice=${JSON.stringify(r.notice)} shift=${r.maxShiftDown}px`);
console.log('ISSUES', issues.length); issues.forEach(i => console.log(' -', i));
chrome.kill(); servers.forEach(s => s.close()); process.exit(0);
