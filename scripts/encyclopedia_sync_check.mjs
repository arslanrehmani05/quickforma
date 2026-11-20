#!/usr/bin/env node
/**
 * Has the published Encyclopedia changed in Sanity since the LIVE site was built?
 *
 *   node scripts/encyclopedia_sync_check.mjs [--live https://www.quickforma.com] [--github-output]
 *
 * It reads only public data (no credentials): the live site's /build-manifest.json and a lightweight Sanity
 * manifest (_id + _rev of every published article and category). Both are fingerprinted with the SAME function
 * (astro/lib/encyclopedia/manifest-hash.mjs), so "different" means a document was published, edited, unpublished or
 * deleted. Exit code 0 always. It also decides WHETHER to trigger (scripts/lib/deploy_guard.mjs): never on an unreadable live site,
 * batching bursts (quiet window), cooldown between triggers, and a daily ceiling. Prints `decision=trigger|wait|skip`.
 *
 * Cost: a handful of tiny requests regardless of how many articles exist (ids and revisions only, 1000 per page),
 * so it can run every 15 minutes at any publishing volume without triggering a single unnecessary build.
 */
import fs from 'node:fs';
import { manifestHash } from '../astro/lib/encyclopedia/manifest-hash.mjs';
import { decide, triggerHistory } from './lib/deploy_guard.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : d; };
const LIVE = (arg('live', process.env.LIVE_SITE_URL || 'https://www.quickforma.com')).replace(/\/$/, '');
const PROJECT = process.env.SANITY_PROJECT_ID || '60xo4tvv';
const DATASET = process.env.SANITY_DATASET || 'production';
// SANITY_API_ORIGIN / GITHUB_API_URL exist so the pipeline can be tested against local mock servers (tests/astro/publishPipeline.test.ts)
const API = `${(process.env.SANITY_API_ORIGIN || `https://${PROJECT}.apicdn.sanity.io`).replace(/\/$/, '')}/v2026-01-01/data/query/${DATASET}`;
const RETRY_BASE_MS = +(process.env.SYNC_RETRY_BASE_MS || 500);
const PAGE = 1000;

async function get(url, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'quickforma-sync-check' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) { last = e; await new Promise((res) => setTimeout(res, RETRY_BASE_MS * 2 ** i)); }
  }
  throw last;
}
const query = (q, params = {}) => {
  const u = new URL(API);
  u.searchParams.set('query', q);
  for (const [k, v] of Object.entries(params)) u.searchParams.set('$' + k, JSON.stringify(v));
  return get(u.toString()).then((j) => j.result);
};

const FILTER = '!(_id in path("drafts.**")) && defined(slug.current)';
const docs = [];
let last = '';
for (;;) {
  const page = await query(`*[_type == "encyclopedia" && ${FILTER} && _id > $last] | order(_id) [0...${PAGE}] { _id, _rev }`, { last });
  docs.push(...page);
  if (page.length < PAGE) break;
  last = page[page.length - 1]._id;
}
const cats = await query(`*[_type == "eCategory" && ${FILTER}] | order(displayOrder asc, name asc) { _id, _rev }`);
const sanityHash = manifestHash([...docs, ...cats]);

let liveHash = null, liveNewest = null, liveKnown = true;
try { const lm = await get(`${LIVE}/build-manifest.json`); liveHash = lm.encyclopedia?.hash ?? null; liveNewest = lm.encyclopedia?.newestUpdatedAt ?? null; liveKnown = liveHash !== null; } catch (e) { liveKnown = false; console.error(`live manifest unavailable (${e.message})`); }

const changed = liveKnown && liveHash !== sanityHash;
// Age of pending changes (documents updated after the live build's newest article). Deletions/unpublishes carry no timestamp.
let pendingNewestMin = null, pendingOldestMin = null;
if (changed && liveNewest) {
  const pend = await query('*[_type in ["encyclopedia","eCategory"] && !(_id in path("drafts.**")) && _updatedAt > $since]{_updatedAt}', { since: liveNewest });
  if (pend.length) { const ts = pend.map((d) => Date.parse(d._updatedAt)); pendingNewestMin = (Date.now() - Math.max(...ts)) / 60e3; pendingOldestMin = (Date.now() - Math.min(...ts)) / 60e3; }
}
// Trigger history (needs GITHUB_TOKEN + GITHUB_REPOSITORY; without them the ceiling/cooldown cannot be enforced and is reported as unknown)
let hist = { triggers24h: 0, lastTriggerMin: null }, historyKnown = false;
if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY) {
  try {
    const gh = (p) => fetch((process.env.GITHUB_API_URL || 'https://api.github.com') + p, { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'quickforma-sync-check' } }).then((r) => { if (!r.ok) throw new Error(`GitHub HTTP ${r.status}`); return r.json(); });
    hist = await triggerHistory(gh, process.env.GITHUB_REPOSITORY, 'encyclopedia-deploy.yml'); historyKnown = true;
  } catch (e) { console.error(`trigger history unavailable (${e.message}); failing safe`); }
}
const force = process.argv.includes('--force');
const cfg = { quietMin: +(process.env.QUIET_MINUTES || 10), maxWaitMin: +(process.env.MAX_WAIT_MINUTES || 60), cooldownMin: +(process.env.COOLDOWN_MINUTES || 30), maxPerDay: +(process.env.MAX_DEPLOYS_PER_DAY || 24) };
let decision = decide({ changed, liveKnown, pendingNewestMin, pendingOldestMin, ...hist, force }, cfg);
if (process.argv.includes('--github-output') && !historyKnown && decision.action === 'trigger' && !force) decision = { action: 'skip', alert: true, reason: 'trigger history unavailable: failing safe, not triggering' };

console.log(`sanity: ${docs.length} articles, ${cats.length} categories, hash ${sanityHash}`);
console.log(`live:   hash ${liveHash ?? '(none)'}  newestUpdatedAt ${liveNewest ?? '(none)'}`);
console.log(`changed=${changed}  pendingNewestMin=${pendingNewestMin === null ? 'n/a' : pendingNewestMin.toFixed(1)}  triggers24h=${hist.triggers24h}  lastTriggerMin=${hist.lastTriggerMin === null ? 'n/a' : hist.lastTriggerMin.toFixed(1)}`);
console.log(`decision=${decision.action} (${decision.reason})`);
if (process.argv.includes('--github-output') && process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\nsanity_hash=${sanityHash}\naction=${decision.action}\nalert=${decision.alert}\nreason=${decision.reason.replace(/[\r\n]/g, ' ')}\n`);
