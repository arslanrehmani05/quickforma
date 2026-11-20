import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { normalizeEntry, normalizeCategory, RESERVED_SLUGS } from '../../astro/lib/encyclopedia/validate';
import { buildIndex, paginate, letterOf, categoryUrl, letterUrl, CATEGORY_PAGE_SIZE } from '../../astro/lib/encyclopedia/derive';
import { manifestHash } from '../../astro/lib/encyclopedia/manifest-hash.mjs';
import { buildEncyclopediaData } from '../../astro/lib/encyclopedia/source';

const root = process.cwd();
const block = (text = 'x') => ({ _type: 'block', _key: 'k', style: 'normal', children: [{ _type: 'span', text, marks: [] }] });
const good = (over: any = {}) => ({ _id: 'd1', _rev: 'r1', _updatedAt: '2026-01-01T00:00:00Z', title: 'Gross Margin', slug: 'gross-margin', shortDefinition: 'Revenue minus COGS.', simpleExplanation: [block()], ...over });

describe('document validation (a bad article must never break the build or publish garbage)', () => {
  it('accepts a well-formed article', () => {
    const { entry, issues } = normalizeEntry(good());
    expect(entry?.slug).toBe('gross-margin');
    expect(issues.filter((i) => i.level === 'exclude')).toEqual([]);
  });

  it.each([
    ['missing title', { title: undefined }],
    ['missing slug', { slug: undefined }],
    ['missing definition', { shortDefinition: '   ' }],
    ['uppercase/invalid slug', { slug: 'Gross Margin' }],
    ['double hyphen slug', { slug: 'gross--margin' }],
    ['missing _rev', { _rev: undefined }],
    ...[...RESERVED_SLUGS].map((s) => [`reserved slug "${s}"`, { slug: s }] as [string, any]),
  ])('excludes: %s', (_n, over) => {
    const { entry, issues } = normalizeEntry(good(over));
    expect(entry).toBeUndefined();
    expect(issues.some((i) => i.level === 'exclude')).toBe(true);
  });

  it('rejects non-objects and null without throwing', () => {
    for (const bad of [null, undefined, 'text', 42, []]) expect(() => normalizeEntry(bad as any)).not.toThrow();
    expect(normalizeEntry(null).entry).toBeUndefined();
  });

  it('repairs malformed parts and keeps the article', () => {
    const { entry, issues } = normalizeEntry(good({
      simpleExplanation: [{ nope: 1 }, null, block('ok')],
      howItWorks: 'not an array',
      faqs: [{ question: 'only a question' }, { question: 'q', answer: 'a' }, null],
      relatedConcepts: [null, { _id: 'x' }, { _id: 'y', title: 'Y', slug: 'y' }],
      categories: [null, { name: 'Finance', slug: 'finance' }],
      synonyms: ['ok', 3, '', null],
      relatedTools: ['roi-calculator', 5],
      previousSlugs: ['gross-margin', 'old name', 'category', 'older-name'],
    }));
    expect(entry!.simpleExplanation).toHaveLength(1);
    expect(entry!.howItWorks).toEqual([]);
    expect(entry!.faqs).toEqual([{ question: 'q', answer: 'a' }]);
    expect(entry!.relatedConcepts.map((r) => r.slug)).toEqual(['y']);
    expect(entry!.categories.map((c) => c.slug)).toEqual(['finance']);
    expect(entry!.synonyms).toEqual(['ok']);
    expect(entry!.relatedTools).toEqual(['roi-calculator']);
    expect(entry!.previousSlugs).toEqual(['older-name']);
    expect(issues.filter((i) => i.level === 'fix').length).toBeGreaterThanOrEqual(5);
  });

  it('warns (does not exclude) a thin article with no body', () => {
    const { entry, issues } = normalizeEntry(good({ simpleExplanation: undefined }));
    expect(entry).toBeDefined();
    expect(issues.some((i) => i.level === 'warn' && /thin/.test(i.message))).toBe(true);
  });

  it('normalizes categories and rejects invalid ones', () => {
    expect(normalizeCategory({ _id: 'c', _rev: 'r', slug: 'finance', name: 'Finance' })?.slug).toBe('finance');
    expect(normalizeCategory({ _id: 'c', _rev: 'r', slug: 'Bad Slug', name: 'X' })).toBeNull();
    expect(normalizeCategory(null)).toBeNull();
  });
});

describe('indexing, pagination and URLs', () => {
  const meta = (slug: string, title: string, cats: string[], over: any = {}) => ({
    _id: slug, _rev: 'r', _updatedAt: `2026-0${(slug.length % 9) + 1}-01T00:00:00Z`, title, slug, previousSlugs: [], shortDefinition: 'd',
    category: null, categories: cats.map((c) => ({ slug: c, name: c })), synonyms: [], relatedTools: [], relatedConcepts: [], faqCount: 0, hasBody: true, ...over,
  });
  const data = (entries: any[]) => ({ entries, categories: [{ _id: 'c1', _rev: 'r', slug: 'finance', name: 'Finance' }, { _id: 'c2', _rev: 'r', slug: 'tax', name: 'Tax' }], report: {} as any });

  it('URL builders match the existing public URL scheme', () => {
    expect(categoryUrl('finance')).toBe('/encyclopedia/category/finance');
    expect(categoryUrl('finance', 1)).toBe('/encyclopedia/category/finance');
    expect(categoryUrl('finance', 3)).toBe('/encyclopedia/category/finance/page/3');
    expect(letterUrl('a')).toBe('/encyclopedia/index/a');
  });

  it('paginates, including the empty list', () => {
    expect(paginate([], 10)).toEqual([[]]);
    expect(paginate([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(paginate(Array.from({ length: 121 }, (_, i) => i), CATEGORY_PAGE_SIZE).map((p) => p.length)).toEqual([60, 60, 1]);
  });

  it('letters: A-Z, everything else under "other"', () => {
    expect(letterOf('Gross Margin')).toBe('g');
    expect(letterOf('  équité')).toBe('other');
    expect(letterOf('401(k)')).toBe('other');
  });

  it('groups by category (multi-category and legacy single-category fallback) and by letter', () => {
    const idx = buildIndex(data([meta('a', 'Alpha', ['finance']), meta('b', 'Beta', ['finance', 'tax']), meta('c', 'Gamma', [], { category: { slug: 'tax', name: 'tax' } })]) as any);
    expect(idx.entriesByCategory.get('finance')!.map((e) => e.slug)).toEqual(['a', 'b']);
    expect(idx.entriesByCategory.get('tax')!.map((e) => e.slug)).toEqual(['b', 'c']);
    expect([...idx.entriesByLetter.keys()].sort()).toEqual(['a', 'b', 'g']);
    expect(idx.categories.find((c) => c.slug === 'finance')!.count).toBe(2);
  });

  it('collects previous-slug redirects pointing at the live slug', () => {
    const idx = buildIndex(data([meta('new-name', 'New', ['finance'], { previousSlugs: ['old-name', 'older-name'] })]) as any);
    expect(idx.redirects).toEqual([{ from: '/encyclopedia/old-name', to: '/encyclopedia/new-name' }, { from: '/encyclopedia/older-name', to: '/encyclopedia/new-name' }]);
  });

  it('tool guides: direct matches first, then a deterministic rotation, never the same four for everything', () => {
    const entries = Array.from({ length: 40 }, (_, i) => meta(`e${i}`, `E${i}`, ['finance-investing'], i === 3 ? { relatedTools: ['roi-calculator'] } : {}));
    const idx = buildIndex(data(entries) as any);
    const g1 = idx.guidesForTool('roi-calculator', 'finance'); // tool category "finance" maps to eCategory "finance-investing"
    expect(g1[0].slug).toBe('e3');
    expect(g1).toHaveLength(4);
    expect(idx.guidesForTool('roi-calculator', 'finance').map((e) => e.slug)).toEqual(g1.map((e) => e.slug)); // deterministic
    const seen = new Set<string>();
    for (let t = 0; t < 200; t++) idx.guidesForTool(`tool-${t}`, 'finance').forEach((e) => seen.add(e.slug));
    expect(seen.size).toBeGreaterThan(30); // every article gets linked from some tool, not just the latest four
  });

  it('manifest hash is order-independent and changes when any revision changes', () => {
    const a = [{ _id: '1', _rev: 'a' }, { _id: '2', _rev: 'b' }];
    expect(manifestHash(a)).toBe(manifestHash([...a].reverse()));
    expect(manifestHash(a)).not.toBe(manifestHash([{ _id: '1', _rev: 'a' }, { _id: '2', _rev: 'c' }]));
    expect(manifestHash(a)).not.toBe(manifestHash([a[0]]));
  });
});

describe('build-time data source (fixture mode, no network)', () => {
  let dir = '';
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qf-enc-test-'));
    execFileSync('node', ['scripts/dev/encyclopedia_fixture.mjs', '--count', '40', '--bad', '--out', dir], { cwd: root });
  });
  const saved = { ...process.env };
  afterEach(() => { process.env = { ...saved }; });

  it('loads valid articles, excludes malformed ones, repairs fixable ones, reports everything', async () => {
    process.env.ENCYCLOPEDIA_SOURCE = `fixture:${dir}`;
    const { entries, report } = await buildEncyclopediaData();
    const slugs = new Set(entries.map((e) => e.slug));
    expect(entries.length).toBe(44); // 40 valid + fix-blocks + prev-shadow + thin + prev-ok
    expect(report.excluded.map((x) => x.id).sort()).toEqual(['bad-dup-a', 'bad-no-def', 'bad-no-title', 'bad-reserved', 'bad-slug-chars']);
    expect(slugs.has('fix-blocks') && slugs.has('thin-article') && slugs.has('renamed-concept')).toBe(true);
    expect(slugs.has('category')).toBe(false);
    expect(report.fixed.length).toBeGreaterThan(0);
    expect(report.entriesInManifest).toBe(49);
    expect(entries.find((e) => e.slug === 'renamed-concept')!.previousSlugs).toEqual(['legacy-old-name']);
    expect(report.warnings.some((w) => /also a live slug/.test(w.message))).toBe(true);
  });

  it('reports duplicate titles/descriptions as warnings without failing the build', async () => {
    const d4 = fs.mkdtempSync(path.join(os.tmpdir(), 'qf-enc-dup-'));
    fs.mkdirSync(path.join(d4, 'docs'));
    const list = ['a', 'b'].map((x) => ({ _id: x, _rev: 'r', title: x.toUpperCase(), slug: x, shortDefinition: 'same def', seoTitle: 'Same SEO title' }));
    for (const d of list) fs.writeFileSync(path.join(d4, 'docs', `${d._id}.json`), JSON.stringify({ _rev: 'r', doc: d }));
    fs.writeFileSync(path.join(d4, 'manifest.json'), JSON.stringify({ categories: [], entries: list.map((d) => ({ _id: d._id, _rev: 'r' })) }));
    process.env.ENCYCLOPEDIA_SOURCE = `fixture:${d4}`;
    const { entries, report } = await buildEncyclopediaData();
    expect(entries).toHaveLength(2);
    expect(report.warnings.filter((w) => /duplicate (title|meta description)/.test(w.message)).length).toBe(2);
  });

  it('keeps the duplicate that was updated most recently', async () => {
    process.env.ENCYCLOPEDIA_SOURCE = `fixture:${dir}`;
    const { entries } = await buildEncyclopediaData();
    expect(entries.find((e) => e.slug === entries.find((x) => x._id === 'doc-000000')!.slug)!._id).toBe('doc-000000');
  });

  it('is deterministic: identical input gives identical output and manifest hash', async () => {
    process.env.ENCYCLOPEDIA_SOURCE = `fixture:${dir}`;
    const a = await buildEncyclopediaData(); const b = await buildEncyclopediaData();
    expect(b.report.manifestHash).toBe(a.report.manifestHash);
    expect(JSON.stringify(b.entries)).toBe(JSON.stringify(a.entries));
  });

  it('fails the build when a large share of documents is invalid (schema break, not a few bad articles)', async () => {
    const d2 = fs.mkdtempSync(path.join(os.tmpdir(), 'qf-enc-broken-'));
    fs.mkdirSync(path.join(d2, 'docs'));
    const entries: any[] = [];
    for (let i = 0; i < 12; i++) {
      const doc = i < 6 ? { _id: `ok${i}`, _rev: 'r', title: `T${i}`, slug: `t-${i}`, shortDefinition: 'd' } : { _id: `bad${i}`, _rev: 'r', title: `T${i}` }; // no slug
      fs.writeFileSync(path.join(d2, 'docs', `${doc._id}.json`), JSON.stringify({ _rev: 'r', doc }));
      entries.push({ _id: doc._id, _rev: 'r' });
    }
    fs.writeFileSync(path.join(d2, 'manifest.json'), JSON.stringify({ categories: [], entries }));
    process.env.ENCYCLOPEDIA_SOURCE = `fixture:${d2}`;
    await expect(buildEncyclopediaData()).rejects.toThrow(/excluded as invalid/);
    process.env.ENCYCLOPEDIA_MAX_EXCLUDED_RATIO = '0.9';
    await expect(buildEncyclopediaData()).resolves.toBeTruthy();
  });

  it('treats a document missing from the store as excluded, not as a crash', async () => {
    const d3 = fs.mkdtempSync(path.join(os.tmpdir(), 'qf-enc-missing-'));
    fs.mkdirSync(path.join(d3, 'docs'));
    fs.writeFileSync(path.join(d3, 'docs', 'a.json'), JSON.stringify({ _rev: 'r', doc: { _id: 'a', _rev: 'r', title: 'A', slug: 'a', shortDefinition: 'd' } }));
    fs.writeFileSync(path.join(d3, 'manifest.json'), JSON.stringify({ categories: [], entries: [{ _id: 'a', _rev: 'r' }, { _id: 'ghost', _rev: 'r' }] }));
    process.env.ENCYCLOPEDIA_SOURCE = `fixture:${d3}`;
    const { entries, report } = await buildEncyclopediaData();
    expect(entries.map((e) => e.slug)).toEqual(['a']);
    expect(report.excluded[0].message).toMatch(/missing from the document store/);
  });

  it('FAILS (rather than publishing an empty or partial Encyclopedia) when Sanity is unreachable', async () => {
    process.env.ENCYCLOPEDIA_SOURCE = 'sanity';
    process.env.SANITY_API_HOST = 'http://127.0.0.1:9'; // test hook: nothing listens on port 9
    await expect(buildEncyclopediaData()).rejects.toThrow(/Sanity request failed after 4 attempts/);
  }, 60000);

  it('never reads or needs a client-side token variable', () => {
    const src = fs.readFileSync(path.join(root, 'astro/lib/encyclopedia/source.ts'), 'utf8');
    expect(src).not.toMatch(/VITE_|PUBLIC_.*TOKEN/);
    expect(src).toMatch(/process\.env\.SANITY_READ_TOKEN/); // optional, server-side only
    expect(src).not.toMatch(/console\.(log|warn|error)\([^)]*token/i); // the token is never printed
  });
});
