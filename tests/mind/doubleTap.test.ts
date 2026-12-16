// @vitest-environment jsdom
// Regression: tapping an answer twice quickly scored the same question twice (the second tap was evaluated against the
// question still on screen during the feedback delay). A double tap must count once.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { StroopGame } from '../../src/components/mind/StroopGame';
import { TaskSwitchGame } from '../../src/components/mind/TaskSwitchGame';
import { NumberComparisonGame } from '../../src/components/mind/NumberComparisonGame';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ''; });

const mount = async (C: React.FC<{ onBack: () => void }>) => {
  const el = document.createElement('div'); document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => { root.render(React.createElement(C, { onBack: () => {} })); });
  return { el, root };
};
const find = (el: HTMLElement, re: RegExp) => [...el.querySelectorAll('button')].find((b) => re.test((b.textContent || '').trim())) as HTMLButtonElement;
// Two separate click events with no timer running in between, like a real double tap.
const doubleTap = async (b: HTMLButtonElement) => { await act(async () => { b.click(); }); await act(async () => { b.click(); }); };

describe('a double tap counts once', () => {
  it('Stroop: tapping the right color twice scores one answer', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0); // congruent trial in the first palette color
    const { el, root } = await mount(StroopGame);
    await act(async () => { find(el, /Start 60s Sprint/).click(); });
    await doubleTap(find(el, /^Red$/));
    expect(el.textContent).toMatch(/Score:\s*100(?!\d)/);
    expect(el.textContent).toMatch(/✓\s*1(?!\d)/);
    await act(async () => { root.unmount(); });
  });

  it('Task Switch: tapping an answer twice scores at most one answer', async () => {
    vi.useFakeTimers();
    const { el, root } = await mount(TaskSwitchGame);
    await act(async () => { find(el, /Start 60s Session/).click(); });
    const left = [...el.querySelectorAll('button')].filter((b) => /Even|Low/.test(b.textContent || ''))[0] as HTMLButtonElement;
    const right = [...el.querySelectorAll('button')].filter((b) => /Odd|High/.test(b.textContent || ''))[0] as HTMLButtonElement;
    await doubleTap(left || right);
    const m = (el.textContent || '').match(/Score:\s*(\d+)/);
    expect(Number(m![1])).toBeLessThanOrEqual(100); // one correct answer is worth 100 (150 on a switch); two would be 200 or more
    await act(async () => { root.unmount(); });
  });

  it('Number Comparison: tapping an answer twice scores at most one answer', async () => {
    vi.useFakeTimers();
    const { el, root } = await mount(NumberComparisonGame);
    await act(async () => { find(el, /Start 60s Sprint/).click(); });
    const exprs = [...el.querySelectorAll('button')].filter((b) => /EXPRESSION A|Expression A/i.test(b.textContent || ''));
    await doubleTap(exprs[0] as HTMLButtonElement);
    const m = (el.textContent || '').match(/Score:\s*(\d+)/);
    expect(Number(m![1])).toBeLessThanOrEqual(100);
    await act(async () => { root.unmount(); });
  });
});
