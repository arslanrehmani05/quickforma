#!/usr/bin/env node
/**
 * Read-only verification of the Sanity token remediation (astro/SECURITY-REMEDIATION-PLAN.md). Prints COUNTS and variable NAMES only; never a token value.
 * Usage: node scripts/verify_token_remediation.mjs [https://www.quickforma.com] [--chrome]    (needs `vercel login` on this machine for check 2)
 *   1. production bundle: every JavaScript file referenced by the live page (entry + lazily loaded chunks) is scanned for a Sanity-token-shaped literal
 *   2. Vercel project environment: VITE_SANITY_TOKEN must be absent from Production AND Preview scopes (names and scopes only are read)
 *   3. unauthenticated read still works (the dataset is public), i.e. nothing depends on the token
 *   4. with --chrome (Chrome on port 9333, scripts/dev/browser/cdp.mjs): the live tool page loads with no 401/403 from sanity.io and the related-guides request succeeds
 * Check "new previews do not embed it" needs a NEW preview deployment of the project and the bypass-protected URL: it is listed as MANUAL below.
 */
import { execFileSync } from 'node:child_process';

const SITE = (process.argv.find((a, i) => i > 1 && a.startsWith('http')) || 'https://www.quickforma.com').replace(/\/$/, '');
const TOKEN_SHAPE = /sk[A-Za-z0-9]{100,}/g;
const results = []; const rec = (name, ok, detail) => { results.push({ name, ok, detail }); console.log(`${ok === true ? 'PASS' : ok === false ? 'FAIL' : 'MANUAL'}  ${name}${detail ? ' | ' + detail : ''}`); };
const get = async (u) => { const r = await fetch(u, { headers: { 'user-agent': 'quickforma-token-verify' } }); return r.ok ? r.text() : ''; };

// 1. live bundle scan (entry + chunks)
{
  const html = await get(SITE + '/');
  const entry = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  const seen = new Set(); const queue = [...entry]; let scanned = 0, hits = 0, bytes = 0;
  while (queue.length && seen.size < 400) {
    const f = queue.shift(); if (seen.has(f)) continue; seen.add(f);
    const js = await get(SITE + f); if (!js) continue; scanned++; bytes += js.length; hits += (js.match(TOKEN_SHAPE) || []).length;
    for (const m of js.matchAll(/["'`]\.?\/?((?:assets\/)?[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{6,}\.js)["'`]/g)) { const p = m[1].startsWith('assets/') ? '/' + m[1] : '/assets/' + m[1]; if (!seen.has(p)) queue.push(p); }
  }
  rec('1. live JavaScript contains no Sanity-token-shaped literal', hits === 0 && scanned > 0, `${scanned} files scanned (${(bytes / 1e6).toFixed(1)} MB), ${hits} token-shaped literal(s)`);
}

// 2. Vercel environment names and scopes (read-only API)
try {
  const api = (p) => JSON.parse(execFileSync('npx', ['--yes', 'vercel@latest', 'api', p, '--raw'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  const proj = api('/v9/projects/quickforma');
  const envs = api(`/v10/projects/${proj.id}/env`).envs || [];
  const tok = envs.filter((e) => e.key === 'VITE_SANITY_TOKEN');
  rec('2. VITE_SANITY_TOKEN is absent from the Vercel project (Production and Preview)', tok.length === 0, tok.length ? `still present in: ${tok.map((e) => (e.target || []).join('+')).join('; ')}` : `variables present: ${envs.map((e) => e.key).join(', ')}`);
  const bad = envs.filter((e) => /^(VITE_|PUBLIC_)/.test(e.key) && /(TOKEN|SECRET|KEY|PASSWORD)/i.test(e.key));
  rec('2b. no other secret-looking VITE_/PUBLIC_ variable exists (they are compiled into public JavaScript)', bad.length === 0, bad.map((e) => e.key).join(', ') || 'none');
} catch { rec('2. Vercel environment check', null, 'could not read the project (run `npx vercel@latest login` first); names only are read'); }

// 3. dataset still readable without a token
try {
  const r = await fetch('https://60xo4tvv.apicdn.sanity.io/v2026-01-01/data/query/production?query=count(*%5B_type%3D%3D%22encyclopedia%22%5D)'); const j = await r.json();
  rec('3. the dataset is readable with no token (nothing depends on it)', r.ok && typeof j.result === 'number', `HTTP ${r.status}, ${j.result} encyclopedia documents`);
} catch (e) { rec('3. unauthenticated read', false, String(e.message)); }

// 4. legacy page behaviour after remediation
if (process.argv.includes('--chrome')) {
  try {
    const { openPage } = await import('./dev/browser/cdp.mjs'); const p = await openPage();
    await p.goto(SITE + '/tools/roi-calculator', 6000);
    const bad = (p.netFails || []).filter((f) => /sanity\.io/.test(f.url || '')); const sanityReqs = (p.requests || []).filter((r) => /sanity\.io/.test(r.url));
    const errs = (p.logs || []).filter((l) => /error/.test(l.type) && /sanity|401|403|Unauthorized/i.test(l.text));
    rec('4. live tool page loads without Sanity 401/403 errors', bad.length === 0 && errs.length === 0, `${sanityReqs.length} sanity request(s), ${bad.length} failed, ${errs.length} auth error log(s)`); await p.close();
  } catch (e) { rec('4. browser check', null, 'Chrome on port 9333 not reachable: ' + e.message); }
} else rec('4. legacy behaviour after remediation (related guides)', null, 'run with --chrome (headless Chrome on port 9333)');

rec('5. NEW previews do not embed the token', null, 'MANUAL: after the variable is removed, trigger a new preview build, open it with a team login, save its main JS and run the token-shape scan; old previews (c485b21, 44dd82f) still contain it until deleted or the token is revoked');
console.log(`\n${results.filter((r) => r.ok === true).length} pass, ${results.filter((r) => r.ok === false).length} fail, ${results.filter((r) => r.ok === null).length} manual`);
process.exit(results.some((r) => r.ok === false) ? 1 : 0);
