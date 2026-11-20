/**
 * Performance + accessibility audit of representative pages of the Astro build (dev tool, not part of the site or the test suite).
 *  - Performance: mobile emulation (390x844, 4x CPU slowdown, ~1.6 Mbps / 150 ms latency), FCP, LCP, CLS, long-task total blocking
 *    estimate, transferred bytes (JS / CSS / total), request count, DOM node count.
 *  - Accessibility: built-in structural checks only (no remote code is downloaded or executed): html lang, title, one h1, heading order,
 *    landmarks, image alt, form-control labels, link/button names, duplicate ids, viewport zoom, tap-target size (< 24px), horizontal overflow.
 *    With AXE_PATH=/path/to/axe.min.js (a LOCAL copy, e.g. installed with npm outside the project) axe-core also runs (WCAG 2.0/2.1 A+AA and best-practice,
 *    including colour contrast), and a keyboard pass presses Tab 25 times and reports focus stops without a visible focus indicator and keyboard traps.
 *    Without AXE_PATH, colour contrast is NOT checked. Nothing is downloaded by this script.
 * Usage: AUDIT_URL=http://127.0.0.1:4399 node scripts/dev/browser/audit_pages.mjs out.json [extra paths...]
 */
import fs from 'node:fs';
import { openPage } from './cdp.mjs';

const BASE = process.env.AUDIT_URL || 'http://127.0.0.1:4399';
const out = process.argv[2];

const AXE = process.env.AXE_PATH ? fs.readFileSync(process.env.AXE_PATH, 'utf8') : null;
const PAGES = process.env.AUDIT_PAGES ? process.env.AUDIT_PAGES.split(',') : ['/', '/business', '/developers', '/tools/roi-calculator', '/tools/mortgage-loan-calculator', '/tools/json-formatter-validator', '/tools/invoice-generator', '/tools/word-counter',
  '/mind', '/mind/math-sprint', '/mind/dual-n-back', '/encyclopedia', '/privacy', '/about', '/terms', ...process.argv.slice(3)];

const A11Y = `(() => {
  const v = []; const add = (id, n, sample) => n && v.push({ id, nodes: n, sample });
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const name = (e) => (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby').split(' ')[0])?.textContent || e.textContent || e.getAttribute('title') || e.querySelector('img[alt]')?.getAttribute('alt') || '').trim();
  if (!document.documentElement.lang) add('html-lang', 1);
  if (!document.title.trim()) add('title', 1);
  const h = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]; add('h1-count', h.filter((x) => x.tagName === 'H1').length !== 1 ? 1 : 0, 'h1s=' + h.filter((x) => x.tagName === 'H1').length);
  let prev = 0, skips = 0; for (const x of h) { const l = +x.tagName[1]; if (prev && l > prev + 1) skips++; prev = l; } add('heading-skip', skips);
  add('landmark-main', document.querySelectorAll('main,[role=main]').length === 1 ? 0 : 1);
  const imgs = [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')); add('img-alt', imgs.length, imgs[0]?.src);
  const ctl = [...document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')].filter((e) => vis(e) && !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title); add('control-label', ctl.length, ctl[0] && (ctl[0].outerHTML.slice(0, 90)));
  const nl = [...document.querySelectorAll('a[href]')].filter((a) => vis(a) && !name(a)); add('link-name', nl.length, nl[0]?.outerHTML.slice(0, 90));
  const nb = [...document.querySelectorAll('button')].filter((b) => vis(b) && !name(b)); add('button-name', nb.length, nb[0]?.outerHTML.slice(0, 90));
  const ids = {}; let dup = 0; document.querySelectorAll('[id]').forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; if (ids[e.id] === 2) dup++; }); add('duplicate-id', dup);
  const vp = document.querySelector('meta[name=viewport]')?.content || ''; add('viewport-zoom', /user-scalable\\s*=\\s*no|maximum-scale\\s*=\\s*1(\\.0)?\\b/.test(vp) ? 1 : 0, vp);
  const small = [...document.querySelectorAll('a[href],button')].filter((e) => { if (!vis(e)) return false; const r = e.getBoundingClientRect(); return r.width < 24 || r.height < 24; }).filter((e) => !(e.closest('p,li') && e.tagName === 'A' && getComputedStyle(e).display === 'inline')); add('tap-target-24px', small.length, small[0]?.outerHTML.slice(0, 80));
  add('horizontal-overflow', document.documentElement.scrollWidth > document.documentElement.clientWidth ? 1 : 0);
  return v; })()`;

const p = await openPage();
await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await p.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
await p.send('Network.setCacheDisabled', { cacheDisabled: true });

const INSTALL = `(() => { window.__m = { cls: 0, lcp: 0, fcp: 0, long: [] };
  new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__m.fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); })()`;

async function keyboardPass(p) {
  await p.evalJs(`document.activeElement && document.activeElement.blur(); window.scrollTo(0,0); 0`);
  const seen = []; let noIndicator = 0;
  for (let i = 0; i < 25; i++) {
    await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    const f = await p.evalJs(`(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); const ind = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none') || e.matches(':focus-visible') && false; return { id: e.tagName + '#' + (e.id || '') + '.' + (e.getAttribute('href') || e.getAttribute('name') || (e.innerText || '').slice(0, 20)), ind: !!ind }; })()`);
    if (f) { seen.push(f.id); if (!f.ind) noIndicator++; }
  }
  const distinct = new Set(seen).size;
  return { stops: distinct, noIndicator, trap: seen.length >= 10 && distinct <= 2 };
}

const rows = [];
await p.send('Page.addScriptToEvaluateOnNewDocument', { source: INSTALL }); // observers exist before any page script runs
for (const path of PAGES) {
  const bytes = { js: 0, css: 0, html: 0, img: 0, font: 0, other: 0, total: 0, requests: 0 };
  const types = new Map();
  const onEvt = (d) => {
    if (d.method === 'Network.responseReceived') types.set(d.params.requestId, d.params.type);
    if (d.method === 'Network.loadingFinished') {
      const t = types.get(d.params.requestId) || 'Other';
      const k = t === 'Script' ? 'js' : t === 'Stylesheet' ? 'css' : t === 'Document' ? 'html' : t === 'Image' ? 'img' : t === 'Font' ? 'font' : 'other';
      bytes[k] += d.params.encodedDataLength; bytes.total += d.params.encodedDataLength; bytes.requests++;
    }
  };
  const off = p.onEvent(onEvt);
  await p.goto(BASE + path, 3500);
  off();
  const m = await p.evalJs(`(() => { const x = window.__m; const tbt = x.long.reduce((s, [st, d]) => s + Math.max(0, d - 50), 0); return { fcp: Math.round(x.fcp), lcp: Math.round(x.lcp), cls: +x.cls.toFixed(3), tbt: Math.round(tbt), dom: document.getElementsByTagName('*').length }; })()`);
  const ax = await p.evalJs(A11Y);
  let axe = null, kb = null;
  if (AXE) {
    await p.send('Emulation.setCPUThrottlingRate', { rate: 1 }); // axe is heavy on large pages; throttling only matters for the timing metrics above
    await p.evalJs(AXE);
    axe = await p.evalJs(`axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }).then((r) => r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0] && v.nodes[0].target.join(' ').slice(0, 90) })))`);
    kb = await keyboardPass(p);
    await p.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  rows.push({ path, ...m, bytes, a11y: ax, axe, keyboard: kb });
  console.log(path.padEnd(34), `FCP ${m.fcp} LCP ${m.lcp} CLS ${m.cls} TBT ${m.tbt} DOM ${m.dom}`, `| JS ${(bytes.js / 1024).toFixed(0)}KB total ${(bytes.total / 1024).toFixed(0)}KB`, `| a11y: ${ax.length ? ax.map((v) => `${v.id}(${v.nodes})`).join(' ') : 'clean'}`, axe ? `| axe: ${axe.length ? axe.map((v) => `${v.id}(${v.impact},${v.nodes})`).join(' ') : 'clean'}` : '', kb ? `| kbd: stops ${kb.stops}, noFocusStyle ${kb.noIndicator}, trap ${kb.trap}` : '');
}
fs.writeFileSync(out, JSON.stringify(rows, null, 2));
await p.close();
process.exit(0);
