/**
 * Draft-while-focused logic for InputField (pure functions, unit-tested in tests/ui/inputDraft.test.ts).
 *
 * Problem: many tools clamp the value on every keystroke (`Math.max(100, Number(v))`). With a controlled input that rewrites what the visitor is typing,
 * typing 150 into a field with a minimum of 100 gave 10050 (the first digit "1" was replaced by 100, then "50" was appended).
 *
 * Behaviour: while the field has focus it shows the TEXT THE VISITOR TYPED (the draft). Every change still reaches the tool (onChange/onValueChange), which keeps
 * its own clamped value for calculations. On blur the draft is dropped, the field shows the value the tool actually uses, and if that differs from what was
 * typed a visible, announced notice says so ("Minimum is 100. Using 100.") instead of changing it silently.
 */

export interface DraftState { draft: string | null; notice: string | null }
export const EMPTY_DRAFT: DraftState = { draft: null, notice: null };

/** Parses what a visitor typed. Returns null for text that is not a complete number ('', '-', '.', '-.', '1e'). Accepts '12.', '.5', '-5', '1,200' is NOT a number. */
export function parseTyped(text: string): number | null {
  const t = text.trim();
  if (t === '' || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export const toBound = (v: unknown): number | null => { if (v === undefined || v === null || v === '') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1e6) / 1e6));

/** The state after the visitor changed the text: keep it verbatim, clear any old notice. */
export function onTyped(text: string): DraftState { return { draft: text, notice: null }; }

export interface BlurContext { parentValue: unknown; min?: unknown; max?: unknown }

/**
 * The state after the field lost focus. `parentValue` is the value the tool is using now (after its own clamping).
 * Returns the draft dropped and, when the tool uses a different value than the visitor typed, a plain-language notice.
 */
export function onBlurResolve(state: DraftState, ctx: BlurContext): DraftState {
  if (state.draft === null) return state;
  const used = Number(ctx.parentValue);
  const min = toBound(ctx.min), max = toBound(ctx.max);
  const typed = parseTyped(state.draft);
  if (!Number.isFinite(used)) return { draft: null, notice: null }; // non-numeric field (text input): nothing to compare
  if (typed === null) {
    if (state.draft.trim() === '') return { draft: null, notice: used === 0 ? null : `Enter a value. Using ${fmt(used)}.` };
    return { draft: null, notice: `"${state.draft.trim()}" is not a number. Using ${fmt(used)}.` };
  }
  if (Math.abs(typed - used) <= 1e-9 * Math.max(1, Math.abs(typed))) return { draft: null, notice: null };
  const reason = min !== null && typed < min ? `Minimum is ${fmt(min)}.` : max !== null && typed > max ? `Maximum is ${fmt(max)}.` : 'Value adjusted.';
  return { draft: null, notice: `${reason} Using ${fmt(used)}.` };
}

/** What the input should display: the draft while focused, otherwise the value the tool holds. */
export function shownValue(state: DraftState, parentValue: string | number | readonly string[] | undefined): string | number | readonly string[] | undefined {
  return state.draft !== null ? state.draft : parentValue;
}

/** Composes the two public callbacks: onChange keeps its native meaning (the event), onValueChange receives event.target.value. */
export function composeChange<E extends { target: { value: string } }>(onChange?: (e: E) => void, onValueChange?: (value: string) => void) {
  if (!onChange && !onValueChange) return undefined;
  return (e: E) => { onChange?.(e); onValueChange?.(e.target.value); };
}
