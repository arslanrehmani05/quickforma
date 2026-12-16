// @vitest-environment jsdom
// Regression: Go/No-Go and Sustained Attention started their first trial inside the Start click handler. The
// effect that watches the game state then ran its cleanup, which cleared that trial's timer, so the first
// stimulus stayed on screen for the whole 60 seconds and the game never advanced. Stimuli must keep changing,
// scores must follow the rules, and the session must end after 60 seconds.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { GoNoGoGame } from '../../src/components/mind/GoNoGoGame';
import { SustainedAttentionGame } from '../../src/components/mind/SustainedAttentionGame';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ''; });

const mount = async (C: React.FC<{ onBack: () => void }>) => {
  const el = document.createElement('div'); document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => { root.render(React.createElement(C, { onBack: () => {} })); });
  return { el, root };
};
const click = async (el: HTMLElement, re: RegExp) => {
  const b = [...el.querySelectorAll('button')].find((x) => re.test(x.textContent || ''));
  expect(b, String(re)).toBeTruthy();
  await act(async () => { (b as HTMLButtonElement).click(); });
};
const advance = async (ms: number) => { await act(async () => { vi.advanceTimersByTime(ms); }); };

describe('timed stimulus games keep running', () => {
  it('Go/No-Go: trials advance, the session ends at 60 s', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0); // always a Go trial
    const { el, root } = await mount(GoNoGoGame);
    await click(el, /Start 60s Session/);
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) { seen.add(el.querySelector('button.h-80')?.innerHTML ?? ''); await advance(350); }
    // The stimulus is visible for 700 ms and then blank for 350 ms, so over ~4 s it must appear and disappear.
    expect(seen.size).toBeGreaterThan(1);
    await advance(60000);
    expect(el.textContent).toMatch(/Sprint Completed/);
    expect(el.textContent).toMatch(/Correct Hits\s*0/i);
    await act(async () => { root.unmount(); });
  });

  it('Go/No-Go: pressing Space on every Go trial scores a hit each time', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0); // Go trials only
    const { el, root } = await mount(GoNoGoGame);
    await click(el, /Start 60s Session/);
    for (let t = 0; t < 10; t++) {
      await advance(100);
      await act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); });
      await advance(950);
    }
    expect(el.textContent).toMatch(/Hits:\s*10/);
    expect(el.textContent).toMatch(/Score:\s*1000/);
    await act(async () => { root.unmount(); });
  });

  it('Sustained Attention: letters advance and the session ends at 60 s', async () => {
    vi.useFakeTimers();
    const { el, root } = await mount(SustainedAttentionGame);
    await click(el, /Start Vigilance Session/);
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) { seen.add(el.querySelector('button.h-80')?.textContent ?? ''); await advance(300); }
    expect(seen.size).toBeGreaterThan(3);
    await advance(60000);
    expect(el.textContent).toMatch(/Vigilance Score/i);
    await act(async () => { root.unmount(); });
  });
});
