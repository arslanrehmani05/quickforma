/**
 * Defensive normalisation of Sanity documents. A published document is NOT trusted to be well formed:
 * the build must never crash on, or publish garbage from, a single bad article.
 *
 *   exclude  the article cannot produce a valid page (missing title/slug/definition, invalid or reserved slug)
 *   fix      the article is kept; the malformed part is removed or repaired
 *   warn     the article is kept; something deserves attention
 */
import type { EncyclopediaEntry, EncyclopediaCategory, EntrySource, Issue, PortableBlock, CategoryRef } from './types';

/** First URL segments that belong to Encyclopedia routes, so they cannot be article slugs. */
export const RESERVED_SLUGS = new Set(['category', 'index', 'page', 'a-z', 'search-index']);
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const SECTION_KEYS = ['simpleExplanation', 'howItWorks', 'formulaMethod', 'workedExample', 'interpretation', 'realWorldApplications', 'commonMistakes'] as const;

const cleanBlocks = (v: unknown): PortableBlock[] =>
  Array.isArray(v) ? (v.filter((b) => b && typeof b === 'object' && typeof (b as any)._type === 'string') as PortableBlock[]) : [];

/** http(s) links only (no javascript:, data:, mailto:), with a host. Returns the normalised URL or null. */
export const cleanSourceUrl = (v: unknown): string | null => {
  if (typeof v !== 'string') return null;
  try { const u = new URL(v.trim()); return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') ? u.href : null; } catch { return null; }
};
/** A real calendar date written YYYY-MM-DD that is not in the future. */
export const isPastIsoDate = (v: unknown, now = Date.now()): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v.trim())) return false;
  const t = Date.parse(`${v.trim()}T00:00:00Z`);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === v.trim() && t <= now + 86400000;
};

const cleanRef = (r: any): CategoryRef | null => (r && isStr(r.slug) && isStr(r.name) ? { name: r.name.trim(), slug: r.slug.trim() } : null);

export function normalizeEntry(raw: any): { entry?: EncyclopediaEntry; issues: Issue[] } {
  const issues: Issue[] = [];
  const id = String(raw?._id ?? '(no id)');
  const slug = isStr(raw?.slug) ? raw.slug.trim() : undefined;
  const ex = (message: string) => issues.push({ id, slug, level: 'exclude', message });
  const fix = (message: string) => issues.push({ id, slug, level: 'fix', message });
  const warn = (message: string) => issues.push({ id, slug, level: 'warn', message });

  if (!raw || typeof raw !== 'object') { ex('document is not an object'); return { issues }; }
  if (!isStr(raw._id) || !isStr(raw._rev)) ex('missing _id or _rev');
  if (!isStr(raw.title)) ex('missing title');
  if (!slug) ex('missing slug');
  else if (!SLUG_RE.test(slug)) ex(`invalid slug "${slug}" (lowercase letters, digits and single hyphens only)`);
  else if (RESERVED_SLUGS.has(slug)) ex(`slug "${slug}" is reserved for Encyclopedia routes`);
  if (!isStr(raw.shortDefinition)) ex('missing shortDefinition (required for the page and its metadata)');
  if (issues.some((i) => i.level === 'exclude')) return { issues };

  const entry: EncyclopediaEntry = {
    _id: raw._id, _rev: raw._rev, _updatedAt: isStr(raw._updatedAt) ? raw._updatedAt : '', publishedAt: isStr(raw.publishedAt) ? raw.publishedAt : undefined,
    title: raw.title.trim(), slug: slug!, previousSlugs: [],
    shortDefinition: raw.shortDefinition.trim(),
    category: cleanRef(raw.category), categories: [],
    synonyms: [], simpleExplanation: [], howItWorks: [], formulaMethod: [], workedExample: [], interpretation: [], realWorldApplications: [], commonMistakes: [],
    faqs: [], relatedTools: [], sources: [], relatedConcepts: [],
    seoTitle: isStr(raw.seoTitle) ? raw.seoTitle.trim() : undefined,
    metaDescription: isStr(raw.metaDescription) ? raw.metaDescription.trim() : undefined,
  };

  if (!entry._updatedAt) warn('missing _updatedAt (lastmod will be omitted)');

  for (const key of SECTION_KEYS) {
    if (raw[key] == null) continue;
    const cleaned = cleanBlocks(raw[key]);
    const dropped = (Array.isArray(raw[key]) ? raw[key].length : 1) - cleaned.length;
    if (!Array.isArray(raw[key])) fix(`${key} is not an array; ignored`);
    else if (dropped > 0) fix(`${key}: removed ${dropped} malformed block(s)`);
    entry[key] = cleaned;
  }

  if (Array.isArray(raw.categories)) {
    entry.categories = raw.categories.map(cleanRef).filter(Boolean) as CategoryRef[];
    const dropped = raw.categories.length - entry.categories.length;
    if (dropped) fix(`categories: removed ${dropped} unresolved reference(s)`);
  }
  if (Array.isArray(raw.synonyms)) entry.synonyms = raw.synonyms.filter(isStr).map((s: string) => s.trim());
  if (Array.isArray(raw.faqs)) {
    entry.faqs = raw.faqs.filter((f: any) => f && isStr(f.question) && isStr(f.answer)).map((f: any) => ({ question: f.question.trim(), answer: f.answer.trim() }));
    const dropped = raw.faqs.length - entry.faqs.length;
    if (dropped) fix(`faqs: removed ${dropped} incomplete item(s)`);
  }
  if (raw.sources != null) {
    if (!Array.isArray(raw.sources)) fix('sources is not an array; ignored');
    else {
      const out: EntrySource[] = [];
      for (const r of raw.sources) {
        const url = cleanSourceUrl(r?.url);
        if (r && isStr(r.title) && url) out.push({ title: r.title.trim(), url, ...(isStr(r.publisher) ? { publisher: r.publisher.trim() } : {}) });
      }
      entry.sources = out;
      const dropped = raw.sources.length - out.length;
      if (dropped) fix(`sources: removed ${dropped} item(s) without a title or a valid http(s) link`);
    }
  }
  if (isStr(raw.author)) entry.author = raw.author.trim();
  // A review is only shown when both who and when are recorded, and the date is real and not in the future.
  const hasBy = isStr(raw.reviewedBy), hasOn = raw.reviewedOn != null && String(raw.reviewedOn).trim() !== '';
  if (hasBy && hasOn && isPastIsoDate(raw.reviewedOn)) { entry.reviewedBy = raw.reviewedBy.trim(); entry.reviewedOn = String(raw.reviewedOn).trim(); }
  else if (hasBy || hasOn) warn('review not shown: reviewedBy and a valid past reviewedOn (YYYY-MM-DD) must both be set');
  if (Array.isArray(raw.relatedTools)) entry.relatedTools = raw.relatedTools.filter(isStr);
  if (Array.isArray(raw.relatedConcepts)) {
    entry.relatedConcepts = raw.relatedConcepts
      .filter((r: any) => r && isStr(r._id) && isStr(r.slug) && isStr(r.title))
      .map((r: any) => ({ _id: r._id, slug: r.slug, title: r.title, shortDefinition: isStr(r.shortDefinition) ? r.shortDefinition : undefined }));
    const dropped = raw.relatedConcepts.length - entry.relatedConcepts.length;
    if (dropped) fix(`relatedConcepts: removed ${dropped} unresolved or unpublished reference(s)`);
  }
  if (Array.isArray(raw.previousSlugs)) {
    for (const p of raw.previousSlugs) {
      if (isStr(p) && SLUG_RE.test(p.trim()) && !RESERVED_SLUGS.has(p.trim()) && p.trim() !== entry.slug) entry.previousSlugs.push(p.trim());
      else if (p != null) fix(`previousSlugs: ignored invalid or self-referencing value ${JSON.stringify(p)}`);
    }
  }

  if (!SECTION_KEYS.some((k) => entry[k].length > 0)) warn('article has a definition but no body sections (thin page)');
  return { entry, issues };
}

export function normalizeCategory(raw: any): EncyclopediaCategory | null {
  if (!raw || !isStr(raw._id) || !isStr(raw._rev) || !isStr(raw.slug) || !isStr(raw.name) || !SLUG_RE.test(raw.slug.trim())) return null;
  return {
    _id: raw._id, _rev: raw._rev, slug: raw.slug.trim(), name: raw.name.trim(),
    description: isStr(raw.description) ? raw.description.trim() : undefined,
    seoDescription: isStr(raw.seoDescription) ? raw.seoDescription.trim() : undefined,
    displayOrder: typeof raw.displayOrder === 'number' ? raw.displayOrder : undefined,
  };
}
