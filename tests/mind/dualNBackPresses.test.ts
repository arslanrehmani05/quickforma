// @vitest-environment jsdom
// Regression: pressing a match key used to re-run the game loop, which restarted the trial and
// erased the press, so hits could never be counted. With every trial forced to match, pressing A
// on every scored trial must give a full set of position hits.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { DualNBackGame } from '../../src/components/mind/DualNBackGame';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ''; });

describe('Dual N-Back responses', () => {
  it('counts a position hit when A is pressed on a matching trial', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0); // same cell and letter every trial: every scored trial matches
    const el = document.createElement('div'); document.body.appendChild(el);
    const root = createRoot(el);
    await act(async () => { root.render(React.createElement(DualNBackGame, { onBack: () => {} })); });
    const start = [...el.querySelectorAll('button')].find((b) => /Start Session/.test(b.textContent || ''))!;
    expect(start).toBeTruthy();
    await act(async () => { start.click(); });
    for (let t = 0; t < 20; t++) {
      await act(async () => { vi.advanceTimersByTime(200); });
      await act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })); });
      await act(async () => { vi.advanceTimersByTime(2300); });
    }
    const text = el.textContent || '';
    // Default level is 2-Back: 18 scored trials, all position matches, all pressed.
    expect(text).toMatch(/Hits:\s*18 \/ 18/);
    await act(async () => { root.unmount(); });
  });
});
