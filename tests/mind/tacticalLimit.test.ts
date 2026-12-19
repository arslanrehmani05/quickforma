// @vitest-environment jsdom
// Regression: after the move limit was reached, the board kept accepting moves for the 1.2 s before the level restarted.
// Finishing the level inside that window credited points and then the restart wiped the board. The board must be locked.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { TacticalPlannerGame } from '../../src/components/mind/TacticalPlannerGame';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ''; });

const K = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const squares = (el: HTMLElement) => [...el.querySelectorAll('button[aria-label^="Row "]')] as HTMLButtonElement[];
const parse = (el: HTMLElement) => {
  let N = 0; let knight: number[] = []; const targets: number[][] = []; const hz = new Set<string>();
  for (const b of squares(el)) {
    const m = (b.getAttribute('aria-label') || '').match(/^Row (\d+), column (\d+): (.*)$/)!;
    const r = +m[1] - 1, c = +m[2] - 1; N = Math.max(N, r + 1, c + 1);
    if (m[3] === 'knight') knight = [r, c]; else if (m[3] === 'target') targets.push([r, c]); else if (m[3] === 'hazard') hz.add(`${r},${c}`);
  }
  return { N, knight, targets, hz };
};
const click = async (el: HTMLElement, r: number, c: number) => {
  const b = squares(el).find((x) => (x.getAttribute('aria-label') || '').startsWith(`Row ${r + 1}, column ${c + 1}:`))!;
  await act(async () => { b.click(); });
};
const bfs = (N: number, start: number[], targets: number[][], hz: Set<string>) => {
  const full = (1 << targets.length) - 1; const q: [number, number, number, number[][]][] = [[start[0], start[1], 0, []]]; const seen = new Set([`${start},0`]);
  while (q.length) {
    const [r, c, m, path] = q.shift()!; if (m === full) return path;
    for (const [dr, dc] of K) {
      const nr = r + dr, nc = c + dc; if (nr < 0 || nc < 0 || nr >= N || nc >= N || hz.has(`${nr},${nc}`)) continue;
      let nm = m; targets.forEach((t, i) => { if (t[0] === nr && t[1] === nc) nm |= 1 << i; });
      const k = `${nr},${nc},${nm}`; if (seen.has(k)) continue; seen.add(k); q.push([nr, nc, nm, [...path, [nr, nc]]]);
    }
  }
  return null;
};

describe('Tactical Planner move limit', () => {
  it('ignores clicks between hitting the limit and the restart, so the level cannot be finished late', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div'); document.body.appendChild(el);
    const root = createRoot(el);
    await act(async () => { root.render(React.createElement(TacticalPlannerGame, { onBack: () => {} })); });
    await act(async () => { [...el.querySelectorAll('button')].find((b) => /Begin|Start/i.test(b.textContent || ''))!.click(); });
    const B = parse(el);
    // Waste moves on empty squares until the limit message appears.
    for (let i = 0; i < 12 && !/Move limit/.test(el.textContent || ''); i++) {
      const cur = parse(el).knight;
      const next = K.map(([a, b]) => [cur[0] + a, cur[1] + b]).find(([r, c]) => r >= 0 && c >= 0 && r < B.N && c < B.N && !B.hz.has(`${r},${c}`) && !B.targets.some((t) => t[0] === r && t[1] === c));
      if (!next) break;
      await click(el, next[0], next[1]);
    }
    expect(el.textContent).toMatch(/Move limit/);
    // Try to finish the level from where the knight stands, inside the restart window.
    const path = bfs(B.N, parse(el).knight, B.targets, B.hz)!;
    for (const [r, c] of path) await click(el, r, c);
    expect(el.textContent).not.toMatch(/Next Level|View Final/i);
    expect(el.textContent).toMatch(/Score:\s*0(?!\d)/);
    await act(async () => { vi.advanceTimersByTime(1300); });
    expect(parse(el).knight).toEqual(B.knight); // restarted cleanly at the start square
    expect(el.textContent).toMatch(/Score:\s*0(?!\d)/);
    await act(async () => { root.unmount(); });
  });
});
