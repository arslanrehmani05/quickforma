#!/usr/bin/env node
/**
 * Has the published Encyclopedia changed in Sanity since the LIVE site was built?
 *
 *   node scripts/encyclopedia_sync_check.mjs [--live https://www.quickforma.com] [--github-output]
 *
 * It reads only public data (no credentials): the live site's /build-manifest.json and a lightweight Sanity
 * manifest (_id + _rev of every published article and category). Both are fingerprinted with the SAME function
 * (astro/lib/encyclopedia/manifest-hash.mjs), so "different" means a document was published, edited, unpublished or
 * deleted. Exit code 0 always; prints `changed=true|false` (and writes it to $GITHUB_OUTPUT with --github-output).
 *
 * Cost: a handful of tiny requests regardless of how many articles exist (ids and revisions only, 1000 per page),
 * so it can run every 15 minutes at any publishing volume without triggering a single unnecessary build.
 */
import fs from 'node:fs';
import { manifestHash } from '../astro/lib/encyclopedia/manifest-hash.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : d; };
const LIVE = (arg('live', process.env.LIVE_SITE_URL || 'https://www.quickforma.com')).replace(/\/$/, '');
const PROJECT = process.env.SANITY_PROJECT_ID || '60xo4tvv';
const DATASET = process.env.SANITY_DATASET || 'production';
const API = `https://${PROJECT}.apicdn.sanity.io/v2026-01-01/data/query/${DATASET}`;
const PAGE = 1000;

async function get(url, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'quickforma-sync-check' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) { last = e; await new Promise((res) => setTimeout(res, 500 * 2 ** i)); }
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

let liveHash = null;
try { liveHash = (await get(`${LIVE}/build-manifest.json`)).encyclopedia?.hash ?? null; } catch (e) { console.error(`live manifest unavailable (${e.message}); treating as changed`); }

const changed = liveHash !== sanityHash;
console.log(`sanity: ${docs.length} articles, ${cats.length} categories, hash ${sanityHash}`);
console.log(`live:   hash ${liveHash ?? '(none)'}`);
console.log(`changed=${changed}`);
if (process.argv.includes('--github-output') && process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\nsanity_hash=${sanityHash}\n`);
