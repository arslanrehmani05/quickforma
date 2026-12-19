/**
 * Encyclopedia data source for the static build.
 *
 *   ENCYCLOPEDIA_SOURCE unset or "sanity"   published documents from Sanity's public CDN API (no token needed:
 *                                           the dataset is public; an optional server-side SANITY_READ_TOKEN is
 *                                           supported but never required, never exposed to the browser, never logged)
 *   ENCYCLOPEDIA_SOURCE="fixture:<path>"    a JSON file { categories: [...], entries: [...] } (tests, scale benchmarks)
 *
 * Scalable by design (thousands of articles):
 *   1. a lightweight manifest (_id + _rev) is read in pages of 1000;
 *   2. full documents are fetched ONLY for ids whose _rev is not already in the on-disk cache (.cache/encyclopedia),
 *      in chunks of 25, so a build downloads only what changed;
 *   3. cache entries for ids that disappeared (unpublished/deleted) are removed;
 *   4. transient network errors are retried with backoff; a persistent failure FAILS the build rather than
 *      publishing a site with a missing or partial Encyclopedia (ENCYCLOPEDIA_ALLOW_STALE=1 permits a build from cache only);
 *   5. every document is validated (validate.ts); malformed ones are excluded or repaired and listed in the report;
 *      if more than ENCYCLOPEDIA_MAX_EXCLUDED_RATIO (default 20%) of a non-trivial dataset is excluded the build fails,
 *      because that indicates a schema change, not a few bad articles.
 * The result is memoised for the whole build process.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';
import { manifestHash } from './manifest-hash.mjs';
import { normalizeEntry, normalizeCategory } from './validate';
import type { BuildReport, EncyclopediaData, EncyclopediaEntry, EncyclopediaCategory, EntryMeta, Issue } from './types';

const PROJECT_ID = process.env.SANITY_PROJECT_ID || '60xo4tvv'; // public identifiers, not secrets
const DATASET = process.env.SANITY_DATASET || 'production';
const API_VERSION = '2026-01-01';
// Default under node_modules/.cache: hosts that restore node_modules between builds (Vercel does for supported setups)
// also restore this cache, so a build only downloads documents whose revision changed. Override: ENCYCLOPEDIA_CACHE_DIR.
const CACHE_DIR = process.env.ENCYCLOPEDIA_CACHE_DIR ? path.resolve(process.env.ENCYCLOPEDIA_CACHE_DIR) : path.join(process.cwd(), 'node_modules', '.cache', 'quickforma-encyclopedia');
/** Directory holding one { _rev, doc } JSON file per document: the Sanity cache, or a fixture directory. */
let STORE_DIR = path.join(CACHE_DIR, 'docs');
const MANIFEST_PAGE = 1000;
const DOC_CHUNK = 25;
const DOC_PARALLEL = 4;

const ENTRY_PROJECTION = `{
  _id, _rev, _updatedAt, publishedAt, title, "slug": slug.current, previousSlugs, shortDefinition,
  "category": category->{name, "slug": slug.current},
  "categories": categories[]->{name, "slug": slug.current},
  synonyms, simpleExplanation, howItWorks, formulaMethod, workedExample, interpretation, realWorldApplications, commonMistakes, faqs, relatedTools, sources[]{title, url, publisher},
  "author": coalesce(author->name, author), reviewedBy, reviewedOn,
  "relatedConcepts": relatedConcepts[]->{_id, title, "slug": slug.current, shortDefinition},
  seoTitle, metaDescription
}`;
const PUBLISHED = '!(_id in path("drafts.**")) && defined(slug.current)';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function retry<T>(label: string, fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try { return await fn(); } catch (e) { last = e; if (i < tries - 1) await sleep(500 * 2 ** i); }
  }
  throw new Error(`Sanity request failed after ${tries} attempts (${label}): ${(last as Error)?.message ?? last}`);
}

function readCache(id: string): { _rev: string; doc: any } | null {
  try { return JSON.parse(fs.readFileSync(path.join(CACHE_DIR, 'docs', `${id}.json`), 'utf8')); } catch { return null; }
}
const readStored = (id: string): any | null => { try { return JSON.parse(fs.readFileSync(path.join(STORE_DIR, `${id}.json`), 'utf8')).doc; } catch { return null; } };
function writeCache(id: string, rev: string, doc: any) {
  fs.mkdirSync(path.join(CACHE_DIR, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(CACHE_DIR, 'docs', `${id}.json`), JSON.stringify({ _rev: rev, doc }));
}

async function loadFromSanity(): Promise<{ rawCategories: any[]; manifest: { _id: string; _rev: string }[]; network: number; cached: number; source: string }> {
  const token = process.env.SANITY_READ_TOKEN || undefined; // optional, server-side only
  const apiHost = process.env.SANITY_API_HOST || undefined; // test hook (point at an unreachable host)
  const client = createClient({ projectId: PROJECT_ID, dataset: DATASET, apiVersion: API_VERSION, useCdn: !token && !apiHost, token, perspective: 'published', ...(apiHost ? { apiHost } : {}) });

  const manifest: { _id: string; _rev: string }[] = [];
  let last = '';
  for (;;) {
    const page: { _id: string; _rev: string }[] = await retry('manifest', () =>
      client.fetch(`*[_type == "encyclopedia" && ${PUBLISHED} && _id > $last] | order(_id) [0...$n] { _id, _rev }`, { last, n: MANIFEST_PAGE }));
    manifest.push(...page);
    if (page.length < MANIFEST_PAGE) break;
    last = page[page.length - 1]._id;
  }

  const rawCategories: any[] = await retry('categories', () =>
    client.fetch(`*[_type == "eCategory" && ${PUBLISHED}] | order(displayOrder asc, name asc) { _id, _rev, "slug": slug.current, name, description, seoDescription, displayOrder }`));

  const need: string[] = [];
  let cached = 0;
  for (const m of manifest) {
    const c = readCache(m._id);
    if (c && c._rev === m._rev) cached++; else need.push(m._id);
  }
  // chunks of DOC_CHUNK documents, DOC_PARALLEL requests at a time
  const chunks: string[][] = [];
  for (let i = 0; i < need.length; i += DOC_CHUNK) chunks.push(need.slice(i, i + DOC_CHUNK));
  for (let i = 0; i < chunks.length; i += DOC_PARALLEL) {
    await Promise.all(chunks.slice(i, i + DOC_PARALLEL).map(async (ids, j) => {
      const docs: any[] = await retry(`documents chunk ${i + j}`, () => client.fetch(`*[_id in $ids] ${ENTRY_PROJECTION}`, { ids }));
      for (const d of docs) writeCache(d._id, d._rev, d);
    }));
  }
  // drop cache files of documents that are no longer published
  try {
    const live = new Set(manifest.map((m) => `${m._id}.json`));
    for (const f of fs.readdirSync(path.join(CACHE_DIR, 'docs'))) if (!live.has(f)) fs.rmSync(path.join(CACHE_DIR, 'docs', f), { force: true });
  } catch { /* no cache yet */ }
  STORE_DIR = path.join(CACHE_DIR, 'docs');
  // Categories are cached too so an emergency stale build (ENCYCLOPEDIA_ALLOW_STALE=1) keeps its category pages.
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(path.join(CACHE_DIR, 'categories.json'), JSON.stringify(rawCategories));
  return { rawCategories, manifest, network: need.length, cached, source: `sanity:${PROJECT_ID}/${DATASET}${token ? ' (token)' : ' (public)'}` };
}

/** fixture:<dir> with manifest.json { categories: [...], entries: [{ _id, _rev }] } and docs/<id>.json ({ _rev, doc }). */
function loadFromFixture(dir: string) {
  const base = path.resolve(process.cwd(), dir);
  const m = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json'), 'utf8'));
  STORE_DIR = path.join(base, 'docs');
  return { rawCategories: m.categories ?? [], manifest: (m.entries ?? []) as { _id: string; _rev: string }[], network: 0, cached: 0, source: `fixture:${dir}` };
}

function toMeta(e: EncyclopediaEntry): EntryMeta {
  const { simpleExplanation, howItWorks, formulaMethod, workedExample, interpretation, realWorldApplications, commonMistakes, faqs, sources, ...rest } = e;
  return { ...rest, faqCount: faqs.length, hasBody: [simpleExplanation, howItWorks, formulaMethod, workedExample, interpretation, realWorldApplications, commonMistakes].some((b) => b.length > 0) };
}

/** Reads one article's full content from the document store. Called while its page renders; the result is not retained. */
export function getEntryFull(meta: { _id: string }): EncyclopediaEntry {
  const raw = readStored(meta._id);
  const { entry } = normalizeEntry(raw);
  if (!entry) throw new Error(`[encyclopedia] document ${meta._id} cannot be rendered`);
  return entry;
}

export async function buildEncyclopediaData(): Promise<EncyclopediaData> {
  const t0 = Date.now();
  const spec = process.env.ENCYCLOPEDIA_SOURCE || 'sanity';
  let loaded;
  try {
    loaded = spec.startsWith('fixture:') ? loadFromFixture(spec.slice(8)) : await loadFromSanity();
  } catch (e) {
    if (process.env.ENCYCLOPEDIA_ALLOW_STALE === '1') {
      console.warn(`[encyclopedia] ${(e as Error).message}\n[encyclopedia] ENCYCLOPEDIA_ALLOW_STALE=1: building from the on-disk cache only`);
      const files = fs.existsSync(path.join(CACHE_DIR, 'docs')) ? fs.readdirSync(path.join(CACHE_DIR, 'docs')).filter((f) => f.endsWith('.json')) : [];
      if (!files.length) throw new Error('Sanity unreachable and no cache available: refusing to build an empty Encyclopedia');
      STORE_DIR = path.join(CACHE_DIR, 'docs');
      const manifest = files.map((f) => { const c = JSON.parse(fs.readFileSync(path.join(STORE_DIR, f), 'utf8')); return { _id: c.doc._id as string, _rev: c._rev as string }; });
      let cachedCats: any[] = [];
      try { cachedCats = JSON.parse(fs.readFileSync(path.join(CACHE_DIR, 'categories.json'), 'utf8')); } catch { console.warn('[encyclopedia] no cached categories: category pages will be missing from this stale build'); }
      loaded = { rawCategories: cachedCats, manifest, network: 0, cached: manifest.length, source: 'stale-cache' };
    } else throw e;
  }

  const excluded: Issue[] = []; const fixed: Issue[] = []; const warnings: Issue[] = [];
  const entries: EntryMeta[] = [];
  let total = 0;
  for (const m of loaded.manifest) {
    total++;
    const raw = readStored(m._id);
    if (!raw) { excluded.push({ id: m._id, level: 'exclude', message: 'document listed in the manifest but missing from the document store' }); continue; }
    const { entry, issues } = normalizeEntry(raw);
    for (const i of issues) (i.level === 'exclude' ? excluded : i.level === 'fix' ? fixed : warnings).push(i);
    if (entry) entries.push(toMeta(entry)); // the heavy body is dropped here
  }

  // duplicate slugs: keep the most recently updated document, exclude the others (reported)
  const bySlug = new Map<string, EntryMeta>();
  for (const e of entries.sort((a, b) => (a._updatedAt < b._updatedAt ? 1 : a._updatedAt > b._updatedAt ? -1 : a._id.localeCompare(b._id)))) {
    if (bySlug.has(e.slug)) excluded.push({ id: e._id, slug: e.slug, level: 'exclude', message: `duplicate slug "${e.slug}" (kept ${bySlug.get(e.slug)!._id})` });
    else bySlug.set(e.slug, e);
  }
  const unique = [...bySlug.values()].sort((a, b) => a.slug.localeCompare(b.slug));

  // previousSlugs may never shadow a live slug or be claimed twice
  const claimed = new Map<string, string>();
  let redirects = 0;
  for (const e of unique) {
    e.previousSlugs = e.previousSlugs.filter((p) => {
      if (bySlug.has(p)) { warnings.push({ id: e._id, slug: e.slug, level: 'warn', message: `previousSlug "${p}" is also a live slug; redirect ignored` }); return false; }
      if (claimed.has(p)) { warnings.push({ id: e._id, slug: e.slug, level: 'warn', message: `previousSlug "${p}" already claimed by ${claimed.get(p)}; ignored` }); return false; }
      claimed.set(p, e.slug); redirects++; return true;
    });
  }

  // Duplicate effective <title> / meta description across articles are editorial defects (search engines may drop one).
  // They never fail the build; they are listed in the report so editors can fix them in Sanity.
  const effTitle = (e: EntryMeta) => e.seoTitle || `${e.title} - Definition, Formula & Example | QuickForma Encyclopedia`;
  const effDesc = (e: EntryMeta) => e.metaDescription || e.shortDefinition;
  for (const [label, fn] of [['title', effTitle], ['meta description', effDesc]] as const) {
    const seen = new Map<string, EntryMeta>();
    for (const e of unique) {
      const key = fn(e);
      const first = seen.get(key);
      if (first) warnings.push({ id: e._id, slug: e.slug, level: 'warn', message: `duplicate ${label} shared with "${first.slug}"` });
      else seen.set(key, e);
    }
  }

  const categories: EncyclopediaCategory[] = loaded.rawCategories.map(normalizeCategory).filter(Boolean) as EncyclopediaCategory[];
  const seenCat = new Set<string>();
  const uniqueCategories = categories.filter((c) => (seenCat.has(c.slug) ? false : (seenCat.add(c.slug), true)));

  const ratio = Number(process.env.ENCYCLOPEDIA_MAX_EXCLUDED_RATIO || 0.2);
  const excludedDocs = new Set(excluded.map((x) => x.id)).size; // a document with two problems counts once
  if (total >= 10 && excludedDocs / total > ratio) {
    throw new Error(`[encyclopedia] ${excludedDocs} of ${total} documents were excluded as invalid (> ${Math.round(ratio * 100)}%). This looks like a schema or data problem, not a few bad articles; refusing to build. First issues: ${excluded.slice(0, 3).map((x) => x.message).join('; ')}`);
  }

  const report: BuildReport = {
    source: loaded.source, entriesInManifest: loaded.manifest.length, entriesLoaded: unique.length,
    fetchedFromNetwork: loaded.network, servedFromCache: loaded.cached, excluded, fixed, warnings,
    categories: uniqueCategories.length, redirects,
    manifestHash: manifestHash([...loaded.manifest, ...loaded.rawCategories.filter((c: any) => c && c._id).map((c: any) => ({ _id: c._id, _rev: c._rev }))]),
    durationMs: Date.now() - t0,
  };
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(path.join(CACHE_DIR, 'report.json'), JSON.stringify(report, null, 2));
  } catch { /* report is best-effort */ }
  console.log(`[encyclopedia] ${report.source}: ${unique.length} articles (${loaded.network} fetched, ${loaded.cached} cached), ${uniqueCategories.length} categories, ${redirects} redirects, ${excluded.length} excluded, ${fixed.length} repaired, ${report.durationMs} ms`);
  for (const x of excluded.slice(0, 20)) console.warn(`[encyclopedia] EXCLUDED ${x.id}${x.slug ? ` (${x.slug})` : ''}: ${x.message}`);
  return { entries: unique, categories: uniqueCategories, report };
}

let memo: Promise<EncyclopediaData> | undefined;
export function loadEncyclopedia(): Promise<EncyclopediaData> {
  const g = globalThis as any;
  if (!g.__qfEncyclopedia) g.__qfEncyclopedia = buildEncyclopediaData();
  return (memo ??= g.__qfEncyclopedia);
}
