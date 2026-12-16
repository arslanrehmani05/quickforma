/**
 * Personal bests for the Mind Suite games, kept in the player's own browser (localStorage).
 *
 * Nothing is sent anywhere, and the data is not permanent: it disappears when the player clears site data, uses a
 * private window, or switches browser or device. Every function is safe to call when storage is unavailable
 * (private mode, blocked cookies, quota full): reads return nothing and writes are dropped.
 */
export const STORAGE_KEY = 'qf-mind-scores-v1';
export const MAX_RECENT = 10;

export interface RecentResult { value: number; at: string }
export interface GameRecord {
  best: number;
  bestAt: string;
  plays: number;
  recent: RecentResult[]; // newest first
}
export type Store = Record<string, Record<string, GameRecord>>; // gameId -> variant -> record

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const browserStorage = (): KeyValueStorage | null => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
};

const isRecord = (r: any): r is GameRecord =>
  r && typeof r.best === 'number' && Number.isFinite(r.best) && typeof r.plays === 'number' && Array.isArray(r.recent);

export function readStore(storage: KeyValueStorage | null = browserStorage()): Store {
  if (!storage) return {};
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Store = {};
    for (const [game, variants] of Object.entries(parsed as Record<string, any>)) {
      if (!variants || typeof variants !== 'object') continue;
      for (const [variant, rec] of Object.entries(variants as Record<string, any>)) {
        if (isRecord(rec)) (clean[game] ||= {})[variant] = { ...rec, recent: rec.recent.filter((r: any) => r && Number.isFinite(r.value)).slice(0, MAX_RECENT) };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function getRecord(gameId: string, variant = 'default', storage: KeyValueStorage | null = browserStorage()): GameRecord | null {
  return readStore(storage)[gameId]?.[variant] ?? null;
}

export interface SaveOutcome {
  record: GameRecord | null; // null when storage is unavailable
  isNewBest: boolean; // true on the very first result too
  previousBest: number | null;
  saved: boolean;
}

/** Records one finished run. `lowerIsBetter` is for scores like moves taken or pegs left. */
export function saveResult(
  gameId: string,
  value: number,
  opts: { variant?: string; lowerIsBetter?: boolean; now?: Date; storage?: KeyValueStorage | null } = {},
): SaveOutcome {
  const storage = opts.storage === undefined ? browserStorage() : opts.storage;
  const variant = opts.variant ?? 'default';
  if (!storage || !Number.isFinite(value)) return { record: null, isNewBest: false, previousBest: null, saved: false };
  const store = readStore(storage);
  const prev = store[gameId]?.[variant] ?? null;
  const at = (opts.now ?? new Date()).toISOString();
  const better = !prev || (opts.lowerIsBetter ? value < prev.best : value > prev.best);
  const record: GameRecord = {
    best: better ? value : prev!.best,
    bestAt: better ? at : prev!.bestAt,
    plays: (prev?.plays ?? 0) + 1,
    recent: [{ value, at }, ...(prev?.recent ?? [])].slice(0, MAX_RECENT),
  };
  (store[gameId] ||= {})[variant] = record;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    return { record, isNewBest: better, previousBest: prev?.best ?? null, saved: false };
  }
  return { record, isNewBest: better, previousBest: prev?.best ?? null, saved: true };
}

export function clearAll(storage: KeyValueStorage | null = browserStorage()): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
