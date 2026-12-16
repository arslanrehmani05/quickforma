// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { PersonalBestPanel } from '../../src/components/mind/PersonalBestPanel';
import { TowerOfHanoiGame } from '../../src/components/mind/TowerOfHanoiGame';
import { getRecord, STORAGE_KEY } from '../../src/utils/mind/personalBest';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let el: HTMLElement; let root: Root;
// A small in-memory localStorage: the test runtime's own global localStorage is not a usable Storage.
const installStorage = () => {
  const data: Record<string, string> = {};
  const fake = { getItem: (k: string) => (k in data ? data[k] : null), setItem: (k: string, v: string) => { data[k] = String(v); }, removeItem: (k: string) => { delete data[k]; }, clear: () => { for (const k of Object.keys(data)) delete data[k]; } };
  Object.defineProperty(window, 'localStorage', { configurable: true, value: fake });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: fake });
};
beforeEach(() => { installStorage(); localStorage.clear(); el = document.createElement('div'); document.body.appendChild(el); root = createRoot(el); });
afterEach(async () => { await act(async () => { root.unmount(); }); document.body.innerHTML = ''; localStorage.clear(); });

const render = async (node: React.ReactElement) => { await act(async () => { root.render(node); }); };

describe('personal best panel', () => {
  it('always says scores are saved in this browser only, are not permanent, and explains what that means', async () => {
    await render(React.createElement(PersonalBestPanel, { gameId: 'go-no-go', mode: 'summary' }));
    const text = el.textContent || '';
    expect(text).toMatch(/No score saved yet/);
    expect(text).toMatch(/saved in this browser only/i);
    expect(text).toMatch(/not permanent/i);
    expect(text).toMatch(/nothing is sent to QuickForma/i);
    expect(text).toMatch(/private window/i);
  });

  it('result mode records the run once and announces a first score, then a new personal best', async () => {
    await render(React.createElement(PersonalBestPanel, { gameId: 'go-no-go', mode: 'result', value: 800 }));
    expect(el.textContent).toMatch(/First score saved/);
    expect(getRecord('go-no-go')!.plays).toBe(1);
    // re-render with the same props must not record again
    await render(React.createElement(PersonalBestPanel, { gameId: 'go-no-go', mode: 'result', value: 800 }));
    expect(getRecord('go-no-go')!.plays).toBe(1);
    await act(async () => { root.unmount(); });
    root = createRoot(el);
    await render(React.createElement(PersonalBestPanel, { gameId: 'go-no-go', mode: 'result', value: 1200 }));
    expect(el.textContent).toMatch(/New personal best!/);
    expect(el.textContent).toMatch(/previous best 800/);
    expect(getRecord('go-no-go')!.best).toBe(1200);
  });

  it('summary mode shows the saved best and play count', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ 'go-no-go': { default: { best: 2500, bestAt: 'x', plays: 3, recent: [{ value: 900, at: 'x' }, { value: 2500, at: 'y' }] } } }));
    await render(React.createElement(PersonalBestPanel, { gameId: 'go-no-go', mode: 'summary' }));
    expect(el.textContent).toMatch(/Your best: 2,500 pts/);
    expect(el.textContent).toMatch(/played 3 times/);
  });

  it('clearing needs a second tap and removes the saved scores', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ 'go-no-go': { default: { best: 5, bestAt: 'x', plays: 1, recent: [{ value: 5, at: 'x' }] } } }));
    await render(React.createElement(PersonalBestPanel, { gameId: 'go-no-go', mode: 'summary' }));
    const btn = () => [...el.querySelectorAll('button')].find((b) => /clear|again to clear/i.test(b.textContent || ''))! as HTMLButtonElement;
    await act(async () => { btn().click(); });
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    await act(async () => { btn().click(); });
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(el.textContent).toMatch(/Saved scores cleared/);
  });

  it('says so when the browser cannot store scores', async () => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('blocked'); } });
    try {
      await render(React.createElement(PersonalBestPanel, { gameId: 'go-no-go', mode: 'result', value: 100 }));
      expect(el.textContent).toMatch(/can.t store scores/);
    } finally {
      installStorage();
    }
  });
});

describe('personal best inside a game (Tower of Hanoi, fewer moves is better)', () => {
  const solve = (n: number, f: number, t: number, v: number, out: [number, number][]) => { if (!n) return; solve(n - 1, f, v, t, out); out.push([f, t]); solve(n - 1, v, t, f, out); };
  const playThrough = async (extraDetour: boolean) => {
    const start = [...el.querySelectorAll('button')].find((b) => /Start Puzzle/.test(b.textContent || ''))! as HTMLButtonElement;
    await act(async () => { start.click(); });
    const pegs = () => [...el.querySelectorAll('button')].filter((b) => /Peg [ABC]/.test(b.textContent || '')) as HTMLButtonElement[];
    const moves: [number, number][] = [];
    if (extraDetour) { moves.push([0, 1], [1, 0]); } // two wasted moves
    solve(3, 0, 2, 1, moves);
    for (const [f, t] of moves) { await act(async () => { pegs()[f].click(); }); await act(async () => { pegs()[t].click(); }); }
  };

  it('shows the start-screen note, saves the first result, and keeps the better one', async () => {
    await render(React.createElement(TowerOfHanoiGame, { onBack: () => {} }));
    expect(el.textContent).toMatch(/No score saved yet/);
    await playThrough(true); // 9 moves
    expect(el.textContent).toMatch(/First score saved\.\s*9 moves/);
    const again = [...el.querySelectorAll('button')].find((b) => /Play Again/.test(b.textContent || ''))! as HTMLButtonElement;
    await act(async () => { again.click(); });
    const pegs = () => [...el.querySelectorAll('button')].filter((b) => /Peg [ABC]/.test(b.textContent || '')) as HTMLButtonElement[];
    const moves: [number, number][] = []; solve(3, 0, 2, 1, moves); // 7 moves
    for (const [f, t] of moves) { await act(async () => { pegs()[f].click(); }); await act(async () => { pegs()[t].click(); }); }
    expect(el.textContent).toMatch(/New personal best!\s*7 moves \(previous best 9 moves\)/);
    expect(getRecord('tower-of-hanoi', '3')).toMatchObject({ best: 7, plays: 2 });
  });
});
