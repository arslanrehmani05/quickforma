/**
 * Content-readiness classification for the Astro site (Stage 30-40).
 *
 *   npx vite-node scripts/astro_content_readiness.ts          # write generated artifacts + print summary
 *   npx vite-node scripts/astro_content_readiness.ts --check  # verify the committed artifacts are up to date
 *
 * For every tool and game (32) it decides whether the page has enough real, page-specific content to be
 * INDEXED, using only measurable facts. It writes:
 *   astro/registry/content-readiness.generated.json        per-page tier, reasons and metrics
 *   astro/registry/sitemap-candidate-all.generated.xml     every page that exists in the Astro build
 *   astro/registry/sitemap-candidate-gated.generated.xml   same, minus pages held back by the gate
 * and compares both candidates with the CURRENT public/sitemap.xml (read-only; that file is never modified).
 *
 * Tiers:
 *   ready            dedicated content, adapter-compatible, 6 required sections, >=3 FAQs, >=400 words, metadata in bounds
 *                    (structural/depth standard only: factual and arithmetic accuracy are NOT verified and the
 *                    records are LLM-generated, status ready_for_editorial_review, not human-reviewed)
 *   ready-fix-meta   content is ready but the catalog title/description is out of bounds (proposed fix available)
 *   hold-generic     no dedicated content: the page shows the generic template ("Academic & Student Utility" etc.)
 *   hold-broken      a dedicated record exists but the content adapter cannot read it
 *   hold-mock        the record is flagged as a development mock
 *
 * The indexing gate (ASTRO_INDEX_GATE=enforce) adds noindex,follow to hold-* pages and drops them from the
 * gated sitemap. Default is "report": nothing is changed for visitors or crawlers until the owner approves.
 * This script does NOT verify arithmetic inside worked examples (see STANDARD.numericAccuracy).
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  getToolSeoDataWithFallback,
  hasGeneratedRecord,
  getRecordProvenance,
  getToolContent,
  getGeneratedGameSeoData,
} from '../src/engine/content/contentLoader';
import { RAW_TOOL_SEO_DATA_MAP } from '../src/data/sampleToolSeoData';
import { TOOLS_CATALOG } from '../src/data/toolsCatalog';
import { MIND_GAMES_CATALOG } from '../src/data/mindGamesCatalog';
import { HUBS, LEGAL } from '../astro/registry/hubs';
import metaOverrides from '../astro/registry/meta-overrides.json';

const root = process.cwd();
const checkOnly = process.argv.includes('--check');

export const STANDARD = {
  minWords: 400,
  minFaqs: 3,
  requiredSections: ['atAGlance', 'overview', 'keyFeatures', 'howToUse', 'workedExample', 'faqs'],
  metaTitle: { min: 20, max: 70 },
  metaDescription: { min: 70, max: 160 },
  // Exact sentences of createFallbackToolSeoData (the generic template).
  genericMarkers: ['Calculates complex academic formulas instantly with zero latency', 'provides exact, zero-API instant mathematical and analytical calculations'],
  numericAccuracy: 'NOT VERIFIED by this gate: worked-example arithmetic is not recomputed (one known error found by manual audit).',
};

const textWords = (v: unknown): number => {
  if (typeof v === 'string') return v.split(/\s+/).filter(Boolean).length;
  if (Array.isArray(v)) return v.reduce((n: number, x) => n + textWords(x), 0);
  if (v && typeof v === 'object') return Object.values(v as object).reduce((n: number, x) => n + textWords(x), 0);
  return 0;
};

interface PageRow {
  id: string;
  tier: string;
  source: 'generated' | 'handwritten' | 'generic';
  words: number;
  faqs: number;
  metaTitleLen: number;
  metaDescriptionLen: number;
  reasons: string[];
}

const toolRows: PageRow[] = TOOLS_CATALOG.map((t) => {
  const reasons: string[] = [];
  const generated = hasGeneratedRecord(t.id);
  const handwritten = t.id in RAW_TOOL_SEO_DATA_MAP;
  const source: PageRow['source'] = generated ? 'generated' : handwritten ? 'handwritten' : 'generic';
  let words = 0;
  let faqs = 0;
  let adapterOk = true;
  let seo: any = null;
  try {
    seo = getToolSeoDataWithFallback(t.id);
    words = textWords(seo);
    faqs = seo?.faqs?.faqs?.length ?? 0;
  } catch {
    adapterOk = false;
  }
  const mock = generated && getRecordProvenance(t.id)?.isDevelopmentMock === true;
  const served = (metaOverrides as Record<string, { title: string; description: string }>)[t.id] ?? { title: t.metaTitle, description: t.metaDescription }; // what the page serves (astro/registry/readiness.ts metaFor)
  const titleLen = served.title.length;
  const descLen = served.description.length;

  let tier = 'ready';
  if (source === 'generic') { tier = 'hold-generic'; reasons.push('no dedicated content: generic template'); }
  else if (!adapterOk) { tier = 'hold-broken'; reasons.push('content record is incompatible with the content adapter'); }
  else if (mock) { tier = 'hold-mock'; reasons.push('record is flagged isDevelopmentMock'); }
  else {
    if (words < STANDARD.minWords) { tier = 'hold-generic'; reasons.push(`only ${words} words (< ${STANDARD.minWords})`); }
    if (faqs < STANDARD.minFaqs) { tier = 'hold-generic'; reasons.push(`only ${faqs} FAQs (< ${STANDARD.minFaqs})`); }
    for (const s of STANDARD.requiredSections) if (!seo?.[s]) { tier = 'hold-generic'; reasons.push(`missing section: ${s}`); }
    const flat = JSON.stringify(seo);
    for (const m of STANDARD.genericMarkers) if (flat.includes(m)) { tier = 'hold-generic'; reasons.push(`contains generic-template text: "${m}"`); }
  }
  if (tier === 'ready') {
    const bad: string[] = [];
    if (titleLen < STANDARD.metaTitle.min || titleLen > STANDARD.metaTitle.max) bad.push(`title ${titleLen} chars`);
    if (descLen < STANDARD.metaDescription.min || descLen > STANDARD.metaDescription.max) bad.push(`description ${descLen} chars`);
    if (bad.length) { tier = 'ready-fix-meta'; reasons.push('catalog metadata out of bounds: ' + bad.join(', ')); }
  }
  return { id: t.id, tier, source, words, faqs, metaTitleLen: titleLen, metaDescriptionLen: descLen, reasons };
});

// Proposed metadata for ready-fix-meta pages: the record's own seo.title/description, but ONLY when those are
// within bounds. NOT applied automatically (existing titles/descriptions may already be indexed): copy entries into
// astro/registry/meta-overrides.json after owner approval.
const proposedMeta: Record<string, { title: string; description: string }> = {};
const needsManualMeta: string[] = [];
for (const r of toolRows.filter((x) => x.tier === 'ready-fix-meta')) {
  const seoRec: any = getToolContent(r.id)?.seo;
  const t = seoRec?.title as string | undefined;
  const d = seoRec?.description as string | undefined;
  const ok = t && d && t.length >= STANDARD.metaTitle.min && t.length <= STANDARD.metaTitle.max && d.length >= STANDARD.metaDescription.min && d.length <= STANDARD.metaDescription.max;
  if (ok) proposedMeta[r.id] = { title: t!, description: d! }; else needsManualMeta.push(r.id);
}

const gameRows: PageRow[] = MIND_GAMES_CATALOG.map((g) => {
  const reasons: string[] = [];
  let tier = 'ready';
  let words = 0;
  let faqs = 0;
  let metaT = 0;
  let metaD = 0;
  try {
    const d: any = getGeneratedGameSeoData(g.id);
    if (!d) { tier = 'hold-generic'; reasons.push('no generated game record'); }
    else {
      words = textWords(d);
      faqs = d.faqs?.faqs?.length ?? d.faqs?.length ?? 0;
      metaT = d.seo?.title?.length ?? 0;
      metaD = d.seo?.description?.length ?? 0;
      if (words < 300) { tier = 'hold-generic'; reasons.push(`only ${words} words`); }
      if (hasGeneratedRecord(g.id) && getRecordProvenance(g.id)?.isDevelopmentMock === true) { tier = 'hold-mock'; reasons.push('record is flagged isDevelopmentMock'); }
    }
  } catch { tier = 'hold-broken'; reasons.push('game record incompatible with the adapter'); }
  return { id: g.id, tier, source: 'generated', words, faqs, metaTitleLen: metaT, metaDescriptionLen: metaD, reasons };
});

const count = (rows: PageRow[]) => rows.reduce((a: Record<string, number>, r) => ((a[r.tier] = (a[r.tier] ?? 0) + 1), a), {});
const report = {
  standard: STANDARD,
  counts: { tools: count(toolRows), games: count(gameRows) },
  tools: toolRows,
  games: gameRows,
};

// ------------------------------------------------------------------ sitemap candidates
const SITE = 'https://www.quickforma.com';
const isHeld = (r: PageRow) => r.tier.startsWith('hold');
const staticUrls = ['', ...HUBS.map((h) => `/${h.id}`), ...LEGAL.map((l) => `/${l.slug}`), '/mind'];
const toolUrls = (rows: PageRow[]) => rows.map((r) => `/tools/${r.id}`);
const gameUrls = (rows: PageRow[]) => rows.map((r) => `/mind/${r.id}`);
const all = [...staticUrls, ...toolUrls(toolRows), ...gameUrls(gameRows)];
const gated = [...staticUrls, ...toolUrls(toolRows.filter((r) => !isHeld(r))), ...gameUrls(gameRows.filter((r) => !isHeld(r)))];
// No <lastmod>: records carry only "Month YYYY" text, and an inaccurate lastmod is worse than none.
const xml = (urls: string[]) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url>\n    <loc>${SITE}${u}</loc>\n  </url>\n`).join('')}</urlset>\n`;

const current = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8');
const currentUrls = [...current.matchAll(/<loc>https:\/\/www\.quickforma\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
const cur = new Set(currentUrls);
const diff = (cand: string[]) => {
  const c = new Set(cand);
  return {
    candidate: cand.length,
    inCurrentOnly: currentUrls.filter((u) => !c.has(u)),
    newInCandidate: cand.filter((u) => !cur.has(u)),
  };
};
const cmpAll = diff(all);
const cmpGated = diff(gated);

const files: Record<string, string> = {
  'astro/registry/content-readiness.generated.json': JSON.stringify(report, null, 2) + '\n',
  'astro/registry/meta-overrides.proposed.generated.json': JSON.stringify({ note: 'PROPOSED, not applied. Copy entries to meta-overrides.json after owner approval.', count: Object.keys(proposedMeta).length, needsManual: needsManualMeta, proposed: proposedMeta }, null, 2) + '\n',
  'astro/registry/sitemap-candidate-all.generated.xml': xml(all),
  'astro/registry/sitemap-candidate-gated.generated.xml': xml(gated),
};

if (checkOnly) {
  const stale = Object.entries(files).filter(([f, c]) => !fs.existsSync(path.join(root, f)) || fs.readFileSync(path.join(root, f), 'utf8') !== c).map(([f]) => f);
  if (stale.length) { console.error('STALE readiness artifacts:', stale.join(', '), '\nRun: npx vite-node scripts/astro_content_readiness.ts'); process.exit(1); }
  console.log('Readiness artifacts are up to date.');
  process.exit(0);
}
for (const [f, c] of Object.entries(files)) fs.writeFileSync(path.join(root, f), c);

const bucket = (rows: PageRow[], tier: string) => rows.filter((r) => r.tier === tier).length;
console.log(`TOOLS (${report.counts.tools ? Object.values(report.counts.tools).reduce((a, b) => a + b, 0) : 0}):`, JSON.stringify(report.counts.tools));
console.log('GAMES (32):', JSON.stringify(report.counts.games));
console.log('by source:', JSON.stringify(toolRows.reduce((a: any, r) => ((a[r.source] = (a[r.source] ?? 0) + 1), a), {})));
console.log(`ready=${bucket(toolRows, 'ready')} ready-fix-meta=${bucket(toolRows, 'ready-fix-meta')} hold-generic=${bucket(toolRows, 'hold-generic')} hold-broken=${bucket(toolRows, 'hold-broken')} hold-mock=${bucket(toolRows, 'hold-mock')}`);
console.log(`current sitemap: ${currentUrls.length} URLs`);
console.log(`candidate ALL  : ${cmpAll.candidate} URLs | only in current: ${cmpAll.inCurrentOnly.length} | new: ${cmpAll.newInCandidate.length}`);
console.log(`candidate GATED: ${cmpGated.candidate} URLs | only in current: ${cmpGated.inCurrentOnly.length} | new: ${cmpGated.newInCandidate.length}`);
const encyc = cmpAll.inCurrentOnly.filter((u) => u.startsWith('/encyclopedia'));
console.log(`  of the URLs only in current: ${encyc.length} are /encyclopedia (not migrated yet), others:`, cmpAll.inCurrentOnly.filter((u) => !u.startsWith('/encyclopedia')));
console.log('  new in candidate (sample):', cmpAll.newInCandidate.filter((u) => !u.startsWith('/mind/')).slice(0, 12), `+ ${cmpAll.newInCandidate.filter((u) => u.startsWith('/mind/')).length} game URLs`);
const reasons: Record<string, number> = {};
for (const r of toolRows) for (const x of r.reasons) reasons[x.replace(/\d+/g, 'N')] = (reasons[x.replace(/\d+/g, 'N')] ?? 0) + 1;
console.log(`proposed metadata: ${Object.keys(proposedMeta).length} pages can use their own record SEO; ${needsManualMeta.length} need manual metadata`);
console.log('reasons:', JSON.stringify(reasons));
const words = toolRows.filter((r) => r.source !== 'generic').map((r) => r.words).sort((a, b) => a - b);
console.log('words (dedicated pages): min', words[0], 'median', words[Math.floor(words.length / 2)], 'max', words[words.length - 1]);
