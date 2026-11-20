/** Derived indexes, URLs and pagination for the Encyclopedia routes. Pure functions, no I/O. */
import type { EncyclopediaData, EntryMeta as EncyclopediaEntry, EncyclopediaCategory } from './types';
import categoryMap from '../../registry/encyclopedia-category-map.json';

export const CATEGORY_PAGE_SIZE = 60;
export const LETTER_PAGE_SIZE = 100;
export const HUB_LATEST = 30;
/** Categories with fewer published articles than this are "thin" (candidates for noindex under the gate). */
export const THIN_CATEGORY_MIN = 3;

export const entryUrl = (slug: string) => `/encyclopedia/${slug}`;
export const categoryUrl = (slug: string, page = 1) => (page <= 1 ? `/encyclopedia/category/${slug}` : `/encyclopedia/category/${slug}/page/${page}`);
export const letterUrl = (letter: string, page = 1) => (page <= 1 ? `/encyclopedia/index/${letter}` : `/encyclopedia/index/${letter}/page/${page}`);
export const LETTERS = [...'abcdefghijklmnopqrstuvwxyz', 'other'];
export const letterOf = (title: string): string => { const c = title.trim().charAt(0).toLowerCase(); return /[a-z]/.test(c) ? c : 'other'; };

export function paginate<T>(items: T[], size: number): T[][] {
  if (items.length === 0) return [[]];
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
  return pages;
}

const byTitle = (a: EncyclopediaEntry, b: EncyclopediaEntry) => a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug);
const byRecent = (a: EncyclopediaEntry, b: EncyclopediaEntry) => (a._updatedAt < b._updatedAt ? 1 : a._updatedAt > b._updatedAt ? -1 : a.slug.localeCompare(b.slug));

export interface EncyclopediaIndex {
  entries: EncyclopediaEntry[];
  categories: (EncyclopediaCategory & { count: number })[];
  entriesByCategory: Map<string, EncyclopediaEntry[]>;
  entriesByLetter: Map<string, EncyclopediaEntry[]>;
  latest: EncyclopediaEntry[];
  redirects: { from: string; to: string }[];
  bySlug: Map<string, EncyclopediaEntry>;
  guidesForTool: (toolId: string, toolCategory: string) => EncyclopediaEntry[];
}

const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

export function buildIndex(data: EncyclopediaData): EncyclopediaIndex {
  const entries = [...data.entries].sort(byTitle);
  const bySlug = new Map(entries.map((e) => [e.slug, e]));
  const entriesByCategory = new Map<string, EncyclopediaEntry[]>();
  const entriesByLetter = new Map<string, EncyclopediaEntry[]>();
  for (const e of entries) {
    const slugs = new Set([...e.categories.map((c) => c.slug), ...(e.category ? [e.category.slug] : [])]);
    for (const s of slugs) entriesByCategory.set(s, [...(entriesByCategory.get(s) ?? []), e]);
    const l = letterOf(e.title);
    entriesByLetter.set(l, [...(entriesByLetter.get(l) ?? []), e]);
  }
  const categories = [...data.categories]
    .sort((a, b) => (a.displayOrder ?? 9999) - (b.displayOrder ?? 9999) || a.name.localeCompare(b.name))
    .map((c) => ({ ...c, count: entriesByCategory.get(c.slug)?.length ?? 0 }));
  const redirects = entries.flatMap((e) => e.previousSlugs.map((from) => ({ from: entryUrl(from), to: entryUrl(e.slug) })));

  // Tool -> guides: direct matches first (entries that list the tool), then a deterministic rotation through the
  // entries of the mapped categories, so that EVERY article is eventually linked from some tool page (a "latest 4"
  // rule would keep linking the same four articles forever).
  const pool = (cat: string) => {
    const slugs = (categoryMap as Record<string, string[]>)[cat] ?? [];
    const seen = new Set<string>(); const out: EncyclopediaEntry[] = [];
    for (const s of slugs) for (const e of entriesByCategory.get(s) ?? []) if (!seen.has(e.slug)) { seen.add(e.slug); out.push(e); }
    return out;
  };
  const guidesForTool = (toolId: string, toolCategory: string) => {
    const direct = entries.filter((e) => e.relatedTools.includes(toolId)).sort(byRecent).slice(0, 4);
    const need = 4 - direct.length;
    if (need <= 0) return direct;
    const p = pool(toolCategory).filter((e) => !direct.includes(e));
    if (!p.length) return direct;
    const start = hash(toolId) % p.length;
    const rotated = Array.from({ length: Math.min(need, p.length) }, (_, k) => p[(start + k) % p.length]);
    return [...direct, ...rotated];
  };

  return { entries, categories, entriesByCategory, entriesByLetter, latest: [...entries].sort(byRecent).slice(0, HUB_LATEST), redirects, bySlug, guidesForTool };
}
