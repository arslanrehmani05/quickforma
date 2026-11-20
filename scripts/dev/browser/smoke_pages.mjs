/**
 * Browser smoke test for the non-tool pages and all 32 games: hubs, legal, Mind hub, 404, header search modal,
 * directory filter, legacy ?game= redirect, trust-badge popovers, and every game page (hydrates, starts, no errors).
 * Usage: node scripts/dev/browser/smoke_pages.mjs
 */
import { openPage, SET_INPUT } from './cdp.mjs';
import fs from 'node:fs';
const A = process.env.ASTRO_URL || 'http://127.0.0.1:4399';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const games = JSON.parse(fs.readFileSync(root + '/astro/registry/game-registry.generated.json', 'utf8')).games.map(g => g.id);
const others = ['/', '/business', '/ecommerce', '/marketing', '/operations', '/students', '/science', '/developers', '/privacy', '/terms', '/about', '/contact', '/mind', '/404'];
const IGNORE = /googletagmanager|clarity\.ms|fonts\.g|google-analytics|favicon|apple-mobile-web-app-capable|404/i;
const real = (logs, ex) => [...logs.filter(l => /error/.test(l.type) && !IGNORE.test(l.text)), ...ex.map(e => ({ type: 'exception', text: e }))];
const p = await openPage(); const res = [];
for (const path of others) {
  await p.goto(A + path, 700); await p.evalJs(SET_INPUT);
  const r = await p.evalJs(`({ h1: document.querySelectorAll('h1').length, unhydrated: [...document.querySelectorAll('astro-island')].filter(i=>i.hasAttribute('ssr')).length, links: document.querySelectorAll('a[href]').length, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth })`);
  res.push({ path, ...r, errors: real(p.logs, p.exceptions).length });
}
// search modal on home
await p.goto(A + '/', 700);
await p.evalJs(`document.querySelector('[data-search-trigger]').click()`); await p.sleep(900);
const s1 = await p.evalJs(`(() => { const d=document.querySelector('[role=dialog]'); return { open: !!d && !d.hidden, results: d ? d.querySelectorAll('a').length : 0 }; })()`);
await p.evalJs(`(()=>{const i=document.querySelector('[role=dialog] input'); i.value='invoice'; i.dispatchEvent(new Event('input',{bubbles:true}));})()`); await p.sleep(300);
const s2 = await p.evalJs(`(() => { const d=document.querySelector('[role=dialog]'); return { results: d.querySelectorAll('a').length, first: d.querySelector('a')?.getAttribute('href') }; })()`);
await p.evalJs(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); document.querySelector('[role=dialog] input').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await p.sleep(200);
const s3 = await p.evalJs(`document.querySelector('[role=dialog]').hidden`);
// cmd+k
await p.evalJs(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',metaKey:true,bubbles:true}))`); await p.sleep(400);
const s4 = await p.evalJs(`!document.querySelector('[role=dialog]').hidden`);
// directory filter on home
await p.goto(A + '/', 500);
const f = await p.evalJs(`(() => { const i=document.querySelector('[data-filter-input]'); const before=[...document.querySelectorAll('[data-directory=all] [data-item]')].filter(x=>!x.hidden).length; i.value='gpa'; i.dispatchEvent(new Event('input',{bubbles:true})); const after=[...document.querySelectorAll('[data-directory=all] [data-item]')].filter(x=>!x.hidden).length; return { before, after, status: document.querySelector('[data-filter-status]').textContent }; })()`);
// Mind hub legacy redirect
await p.goto(A + '/mind?game=math-sprint', 1500); const redirected = await p.evalJs('location.pathname');
// trust badge popover (details) open
await p.goto(A + '/', 400); const tb = await p.evalJs(`(() => { const d=document.querySelector('details[data-badge]'); d.querySelector('summary').click(); return d.open; })()`);
console.log('PAGES'); for (const r of res) console.log(`  ${r.path.padEnd(14)} h1=${r.h1} links=${String(r.links).padStart(4)} unhydrated=${r.unhydrated} overflow=${r.overflow} errors=${r.errors}`);
console.log('SEARCH modal:', JSON.stringify({ openedViaTrigger: s1, afterTyping_invoice: s2, closedWithEsc: s3, reopenedWithCmdK: s4 }));
console.log('FILTER home directory:', JSON.stringify(f));
console.log('MIND legacy redirect /mind?game=math-sprint ->', redirected);
console.log('TRUST badge popover opens (no JS framework):', tb);
// games
const gres = []; 
for (const id of games) {
  await p.goto(`${A}/mind/${id}`, 900);
  const r = await p.evalJs(`({ h1: document.querySelectorAll('h1').length, unhydrated: [...document.querySelectorAll('astro-island')].filter(i=>i.hasAttribute('ssr')).length, islands: document.querySelectorAll('astro-island').length, text: (document.querySelector('[data-game-island]')||{}).innerText?.length || 0 })`);
  const e1 = real(p.logs, p.exceptions);
  // click first start-like button, then re-check for runtime errors
  const clicked = await p.evalJs(`(() => { const b=[...document.querySelectorAll('[data-game-island] button')].find(b=>/start|begin|play|go\\b|launch/i.test(b.textContent)); if(b){b.click();return b.textContent.trim().slice(0,30);} return null; })()`);
  await p.sleep(1200);
  const e2 = real(p.logs, p.exceptions);
  gres.push({ id, ...r, clicked, errBefore: e1.length, errAfter: e2.length, sample: e2[0]?.text?.slice(0, 120) });
}
console.log('GAMES'); for (const g of gres) console.log(`  ${g.id.padEnd(32)} h1=${g.h1} islands=${g.islands} unhydrated=${g.unhydrated} text=${String(g.text).padStart(4)} started=${g.clicked ? 'yes' : 'no-button'} errors=${g.errAfter}${g.sample ? ' :: ' + g.sample : ''}`);
const bad = gres.filter(g => g.h1 !== 1 || g.unhydrated || g.errAfter || g.islands !== 1);
console.log(`GAME SUMMARY: ${gres.length - bad.length}/${gres.length} clean; problems:`, bad.map(b => b.id));
await p.close(); process.exit(0);
