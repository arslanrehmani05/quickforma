import { loadEncyclopedia } from './source';
import { buildIndex, type EncyclopediaIndex } from './derive';
import type { EncyclopediaData } from './types';

export * from './derive';
export type { EncyclopediaEntry, EntryMeta, EncyclopediaCategory, EncyclopediaData } from './types';
export { getEntryFull } from './source';

/** Loads (once per build) the validated Encyclopedia data and its derived indexes. */
export async function getEncyclopedia(): Promise<{ data: EncyclopediaData; index: EncyclopediaIndex }> {
  const g = globalThis as any;
  if (!g.__qfEncyclopediaIndex) g.__qfEncyclopediaIndex = loadEncyclopedia().then((data) => ({ data, index: buildIndex(data) }));
  return g.__qfEncyclopediaIndex;
}
