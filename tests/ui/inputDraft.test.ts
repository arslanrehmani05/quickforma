// Draft-while-focused behaviour. A tiny simulator models the real loop: every keystroke becomes the draft, the tool receives it and keeps its OWN clamped value
// (the handler pattern used by 97 handlers: Math.max(min, Number(v) || 0)); the field shows the draft while focused and the tool's value after blur.
import { describe, it, expect } from 'vitest';
import { EMPTY_DRAFT, composeChange, onBlurResolve, onTyped, parseTyped, shownValue, type DraftState } from '../../src/components/ui/inputDraft';

interface Tool { min?: number; max?: number; clamp: (text: string) => number; initial: number }
const clampTo = (min?: number, max?: number) => (text: string) => { let n = Number(text) || 0; if (min !== undefined) n = Math.max(min, n); if (max !== undefined) n = Math.min(max, n); return n; };

/** Simulates a visitor: `selectAll` replaces the content; each entry of `keys` is appended to the text being typed. Returns what the field shows after every keystroke. */
function type(tool: Tool, keys: string[], opts: { selectAll?: boolean } = {}) {
  let state: DraftState = EMPTY_DRAFT; let parent = tool.initial; let text = opts.selectAll === false ? String(tool.initial) : ''; const shown: string[] = [];
  for (const k of keys) {
    text = k === 'Backspace' ? text.slice(0, -1) : text + k;
    state = onTyped(text); parent = tool.clamp(text);            // the tool clamps its own copy
    shown.push(String(shownValue(state, parent)));                // what the visitor sees while focused
  }
  const after = onBlurResolve(state, { parentValue: parent, min: tool.min, max: tool.max });
  return { shown, used: parent, afterBlurShows: String(shownValue(after, parent)), notice: after.notice };
}
/** The OLD behaviour: the field always shows the tool's (clamped) value. */
function typeOld(tool: Tool, keys: string[]) { let text = ''; let parent = tool.initial; const shown: string[] = []; for (const k of keys) { text = shown.length ? shown[shown.length - 1] + k : k; parent = tool.clamp(text); shown.push(String(parent)); } return shown; }

const min100: Tool = { min: 100, clamp: clampTo(100), initial: 500 };

describe('typing a value inside the range when a minimum applies', () => {
  it('REGRESSION: typing 150 into a field with minimum 100 (old behaviour produced 10050)', () => {
    expect(typeOld(min100, ['1', '5', '0']).at(-1)).toBe('10050');
    const r = type(min100, ['1', '5', '0']);
    expect(r.shown).toEqual(['1', '15', '150']); expect(r.used).toBe(150); expect(r.afterBlurShows).toBe('150'); expect(r.notice).toBeNull();
  });
  it('minimum 1000: 1500 stays 1500 (old behaviour 1000500)', () => { const t: Tool = { min: 1000, clamp: clampTo(1000), initial: 5000 }; expect(typeOld(t, ['1', '5', '0', '0']).at(-1)).toBe('1000500'); expect(type(t, ['1', '5', '0', '0']).afterBlurShows).toBe('1500'); });
  it('fractional minimum 0.1: typing 0.25 works', () => { const t: Tool = { min: 0.1, clamp: clampTo(0.1), initial: 1 }; const r = type(t, ['0', '.', '2', '5']); expect(r.shown).toEqual(['0', '0.', '0.2', '0.25']); expect(r.used).toBe(0.25); expect(r.notice).toBeNull(); });
  it('maximum with a valid value: typing 90 into max 95 works', () => { const t: Tool = { min: 50, max: 95, clamp: clampTo(50, 95), initial: 80 }; const r = type(t, ['9', '0']); expect(r.shown).toEqual(['9', '90']); expect(r.used).toBe(90); expect(r.notice).toBeNull(); });
});

describe('replacing an existing value', () => {
  it('select-all then typing replaces without residue (existing 500 -> 250)', () => { const r = type(min100, ['2', '5', '0']); expect(r.afterBlurShows).toBe('250'); expect(r.used).toBe(250); });
  it('editing in place (cursor at the end of 500, delete one digit, add one)', () => { const r = type(min100, ['Backspace', '7'], { selectAll: false }); expect(r.shown).toEqual(['50', '507']); expect(r.used).toBe(507); });
});

describe('clearing and re-entering', () => {
  it('Backspace to empty shows an empty field (not the minimum), then a new value can be typed', () => {
    const r = type(min100, ['Backspace'], { selectAll: false }); // 500 -> 50: still typing
    expect(r.shown).toEqual(['50']);
    const cleared = type(min100, ['5', 'Backspace']); expect(cleared.shown).toEqual(['5', '']); // the field really is empty while focused
    const again = type(min100, ['5', 'Backspace', '1', '2', '0']); expect(again.shown.at(-1)).toBe('120'); expect(again.used).toBe(120); expect(again.notice).toBeNull();
  });
  it('leaving the field empty is not silent: it shows what the tool uses and says so', () => {
    const r = type(min100, ['5', 'Backspace']); expect(r.afterBlurShows).toBe('100'); expect(r.notice).toBe('Enter a value. Using 100.');
  });
  it('an optional field that falls back to 0 does not nag', () => { const t: Tool = { clamp: clampTo(0), initial: 0, min: 0 }; const r = type(t, ['7', 'Backspace']); expect(r.afterBlurShows).toBe('0'); expect(r.notice).toBeNull(); });
});

describe('decimal and negative input', () => {
  const free: Tool = { clamp: (t) => Number(t) || 0, initial: 1 };
  it('decimals are preserved character by character, including a trailing dot and a leading dot', () => {
    expect(type(free, ['1', '2', '.', '5']).shown).toEqual(['1', '12', '12.', '12.5']);
    expect(type(free, ['.', '5']).shown).toEqual(['.', '.5']); expect(type(free, ['.', '5']).used).toBe(0.5);
  });
  it('negative values where permitted: the minus sign can be typed first', () => { const r = type(free, ['-', '5']); expect(r.shown).toEqual(['-', '-5']); expect(r.used).toBe(-5); expect(r.notice).toBeNull(); });
  it('negative values where NOT permitted get a clear notice, not a silent change', () => { const t: Tool = { min: 0, clamp: clampTo(0), initial: 10 }; const r = type(t, ['-', '5']); expect(r.afterBlurShows).toBe('0'); expect(r.notice).toBe('Minimum is 0. Using 0.'); });
  it('a lone "-" or "." is not a number: announced on blur', () => { const r = type(free, ['-']); expect(r.notice).toBe('"-" is not a number. Using 0.'); });
});

describe('values below the minimum and above the maximum', () => {
  it('below the minimum: the typed text stays while typing; on blur the used value and the reason are shown', () => {
    const r = type(min100, ['5']); expect(r.shown).toEqual(['5']); expect(r.used).toBe(100); expect(r.afterBlurShows).toBe('100'); expect(r.notice).toBe('Minimum is 100. Using 100.');
  });
  it('above the maximum', () => { const t: Tool = { min: 0, max: 300, clamp: clampTo(0, 300), initial: 50 }; const r = type(t, ['5', '0', '0']); expect(r.shown).toEqual(['5', '50', '500']); expect(r.afterBlurShows).toBe('300'); expect(r.notice).toBe('Maximum is 300. Using 300.'); });
  it('a tool that clamps without declaring min/max still gets a notice', () => { const t: Tool = { clamp: clampTo(1), initial: 5 }; const r = type(t, ['0']); expect(r.notice).toBe('Value adjusted. Using 1.'); });
  it('a notice disappears as soon as the visitor types again', () => { const blurred = onBlurResolve(onTyped('5'), { parentValue: 100, min: 100 }); expect(blurred.notice).not.toBeNull(); expect(onTyped('15').notice).toBeNull(); });
});

describe('helpers', () => {
  it('parseTyped accepts complete numbers only', () => {
    for (const [t, n] of [['12', 12], ['12.', 12], ['.5', 0.5], ['-5', -5], ['+3', 3], [' 7 ', 7], ['0.25', 0.25]] as const) expect(parseTyped(t)).toBe(n);
    for (const t of ['', '-', '.', '-.', '1e', '1,200', 'abc', '1.2.3']) expect(parseTyped(t)).toBeNull();
  });
  it('text inputs (non-numeric tool value) never produce a notice', () => { expect(onBlurResolve(onTyped('hello'), { parentValue: 'hello' }).notice).toBeNull(); });
  it('blur without a draft changes nothing', () => { expect(onBlurResolve(EMPTY_DRAFT, { parentValue: 5 })).toBe(EMPTY_DRAFT); });
  it('composeChange: onChange gets the event, onValueChange gets the text; nothing attached when neither is given', () => {
    const got: any[] = []; const e = { target: { value: '12.5' } };
    composeChange((ev: any) => got.push(['event', ev]), (v) => got.push(['value', v]))!(e as any);
    expect(got).toEqual([['event', e], ['value', '12.5']]); expect(composeChange()).toBeUndefined();
  });
});
