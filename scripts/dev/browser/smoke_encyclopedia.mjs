/**
 * Browser smoke test for the Encyclopedia and the Studio mount.
 * Usage: ASTRO_URL=http://localhost:3333 node scripts/dev/browser/smoke_encyclopedia.mjs
 * (use http://localhost:3333 so Sanity's default CORS origin lets the Studio load; start Chrome and the Astro preview first,
 *  see scripts/dev/browser/cdp.mjs). Reads the page list from the built output in dist-astro/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';

const A = process.env.ASTRO_URL || 'http://localhost:3333';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const dist = path.join(root, process.env.DIST || 'dist-astro');
const IGNORE = /googletagmanager|clarity\.ms|fonts\.g|google-analytics|favicon|apple-mobile-web-app-capable|404/i;
const real = (logs, ex) => [...logs.filter((l) => /error/.test(l.type) && !IGNORE.test(l.text)), ...ex.map((e) => ({ text: e }))];

const walk = (dir, out = []) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else if (e.name === 'index.html') out.push(p); } return out; };
const urls = walk(path.join(dist, 'encyclopedia')).map((f) => '/' + path.relative(dist, f).replace(/\/index\.html$/, ''));
const hub = urls.filter((u) => u === '/encyclopedia' || u === '/encyclopedia/');
const cats = urls.filter((u) => u.startsWith('/encyclopedia/category/'));
const letters = urls.filter((u) => u.startsWith('/encyclopedia/index/'));
const entries = urls.filter((u) => /^\/encyclopedia\/[^/]+$/.test(u));

const p = await openPage();
const rows = [];
for (const u of [...hub, ...cats, ...letters, ...entries]) {
  await p.goto(A + u, 400);
  const r = await p.evalJs(`({ h1: document.querySelectorAll('h1').length, links: document.querySelectorAll('a[href]').length, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, redirected: location.pathname })`);
  rows.push({ u, ...r, errors: real(p.logs, p.exceptions).length });
}
const bad = rows.filter((r) => r.h1 !== 1 || r.errors || r.overflow || r.redirected !== r.u);
console.log(`ENCYCLOPEDIA pages: ${rows.length} loaded (hub ${hub.length}, categories ${cats.length}, A-Z ${letters.length}, articles ${entries.length}) | problems: ${bad.length}`, bad.slice(0, 5));

// hub search (lazy index)
await p.goto(A + '/encyclopedia', 500);
const first = entries[0]?.split('/').pop() ?? '';
await p.evalJs(`(()=>{const i=document.querySelector('[data-enc-search]'); i.value=${JSON.stringify(first.split('-')[0])}; i.dispatchEvent(new Event('input',{bubbles:true}));})()`);
await p.sleep(900);
console.log('HUB search:', JSON.stringify(await p.evalJs(`({ visible: !document.querySelector('[data-enc-results]').hidden, results: document.querySelectorAll('[data-enc-results] a').length })`)));

// article: table of contents anchors jump, FAQ present
if (entries[0]) {
  await p.goto(A + entries[0], 500);
  console.log('ARTICLE:', entries[0], JSON.stringify(await p.evalJs(`({ toc: document.querySelectorAll('nav[aria-label="On this page"] a').length, sections: document.querySelectorAll('main section').length, relatedLinks: document.querySelectorAll('main a[href^="/encyclopedia/"]').length })`)));
}

// Studio mount (existing StudioPage, unchanged)
await p.goto(A + '/studio', 500);
let text = '';
for (let i = 0; i < 40 && !/login provider|Sign in|CORS|Loading/i.test(text); i++) { await p.sleep(500); text = await p.evalJs(`document.body.innerText.replace(/\\s+/g,' ').trim().slice(0,200)`); }
await p.sleep(5000);
text = await p.evalJs(`document.body.innerText.replace(/\\s+/g,' ').trim().slice(0,200)`);
console.log('STUDIO:', JSON.stringify({ title: await p.evalJs('document.title'), text, errors: real(p.logs, p.exceptions).length }));
await p.close();
process.exit(0);
