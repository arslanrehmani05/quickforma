import { TOOLS_CATALOG } from '../../../src/data/toolsCatalog';
import categoryMap from '../../registry/encyclopedia-category-map.json';

/** Tools whose category maps to an Encyclopedia category (reverse of encyclopedia-category-map.json), up to 8. */
export function toolsForCategory(eCategorySlug: string) {
  const toolCats = Object.entries(categoryMap as Record<string, string[] | string>).filter(([k, v]) => k !== '_comment' && Array.isArray(v) && v.includes(eCategorySlug)).map(([k]) => k);
  const pool = TOOLS_CATALOG.filter((t) => toolCats.includes(t.category));
  if (!pool.length) return [];
  let h = 0; for (const c of eCategorySlug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const start = h % pool.length;
  return Array.from({ length: Math.min(8, pool.length) }, (_, k) => pool[(start + k) % pool.length]);
}
