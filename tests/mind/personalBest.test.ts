import { describe, it, expect } from 'vitest';
import { saveResult, getRecord, readStore, clearAll, STORAGE_KEY, MAX_RECENT, type KeyValueStorage } from '../../src/utils/mind/personalBest';

const memory = (): KeyValueStorage & { data: Record<string, string> } => {
  const data: Record<string, string> = {};
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; }, removeItem: (k) => { delete data[k]; } };
};

describe('personal bests', () => {
  it('the first result is a new best and is stored', () => {
    const s = memory();
    const out = saveResult('go-no-go', 1200, { storage: s });
    expect(out).toMatchObject({ isNewBest: true, previousBest: null, saved: true });
    expect(getRecord('go-no-go', 'default', s)).toMatchObject({ best: 1200, plays: 1 });
  });

  it('keeps the higher score, counts every play and lists recent results newest first', () => {
    const s = memory();
    saveResult('go-no-go', 1000, { storage: s });
    saveResult('go-no-go', 700, { storage: s });
    const out = saveResult('go-no-go', 1500, { storage: s });
    expect(out.isNewBest).toBe(true);
    expect(out.previousBest).toBe(1000);
    const rec = getRecord('go-no-go', 'default', s)!;
    expect(rec.best).toBe(1500);
    expect(rec.plays).toBe(3);
    expect(rec.recent.map((r) => r.value)).toEqual([1500, 700, 1000]);
    expect(saveResult('go-no-go', 900, { storage: s }).isNewBest).toBe(false);
  });

  it('lower is better for scores such as moves taken', () => {
    const s = memory();
    saveResult('tower-of-hanoi', 40, { storage: s, variant: '5', lowerIsBetter: true });
    expect(saveResult('tower-of-hanoi', 31, { storage: s, variant: '5', lowerIsBetter: true }).isNewBest).toBe(true);
    expect(saveResult('tower-of-hanoi', 35, { storage: s, variant: '5', lowerIsBetter: true }).isNewBest).toBe(false);
    expect(getRecord('tower-of-hanoi', '5', s)!.best).toBe(31);
  });

  it('keeps separate records per game and per variant', () => {
    const s = memory();
    saveResult('math-sprint', 500, { storage: s, variant: 'easy' });
    saveResult('math-sprint', 900, { storage: s, variant: 'hard' });
    saveResult('stroop-challenge', 300, { storage: s });
    expect(getRecord('math-sprint', 'easy', s)!.best).toBe(500);
    expect(getRecord('math-sprint', 'hard', s)!.best).toBe(900);
    expect(getRecord('math-sprint', 'medium', s)).toBeNull();
    expect(getRecord('stroop-challenge', 'default', s)!.best).toBe(300);
  });

  it(`remembers only the last ${MAX_RECENT} results`, () => {
    const s = memory();
    for (let i = 1; i <= 15; i++) saveResult('g', i, { storage: s });
    const rec = getRecord('g', 'default', s)!;
    expect(rec.recent).toHaveLength(MAX_RECENT);
    expect(rec.recent[0].value).toBe(15);
    expect(rec.plays).toBe(15);
  });

  it('never throws when storage is missing, full or holds junk', () => {
    expect(saveResult('g', 5, { storage: null })).toMatchObject({ saved: false, record: null });
    expect(getRecord('g', 'default', null)).toBeNull();
    const full: KeyValueStorage = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => {} };
    expect(saveResult('g', 5, { storage: full })).toMatchObject({ saved: false, isNewBest: true });
    const junk = memory(); junk.data[STORAGE_KEY] = '{not json';
    expect(readStore(junk)).toEqual({});
    expect(saveResult('g', 5, { storage: junk }).saved).toBe(true);
    const odd = memory(); odd.data[STORAGE_KEY] = JSON.stringify({ g: { default: { best: 'x' } }, h: 5, i: { default: { best: 3, plays: 1, recent: [{ value: 'a' }, { value: 2, at: 'now' }] } } });
    expect(readStore(odd).g).toBeUndefined();
    expect(readStore(odd).i.default.recent).toHaveLength(1);
  });

  it('ignores non-finite results', () => {
    const s = memory();
    expect(saveResult('g', NaN, { storage: s }).saved).toBe(false);
    expect(s.data[STORAGE_KEY]).toBeUndefined();
  });

  it('clearAll removes everything', () => {
    const s = memory();
    saveResult('g', 5, { storage: s });
    expect(clearAll(s)).toBe(true);
    expect(readStore(s)).toEqual({});
  });
});
