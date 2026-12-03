import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Build-time rendering smoke test for ALL 478 tools (Node, no browser globals = same as Astro SSR).
 * A tool that throws here cannot use SSR (`client:load`) and must be listed as "only" in
 * astro/registry/island-policy.json (client-only render). Any other failure fails this test.
 */
const root = process.cwd();
const registry = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/tool-registry.generated.json'), 'utf8')).tools as { id: string; component: string; file: string }[];
const policy = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/island-policy.json'), 'utf8'));
const clientOnly = new Set(Object.entries(policy.overrides ?? {}).filter(([, m]) => m === 'only').map(([id]) => id));
const loaders = import.meta.glob('../../src/components/tools/*.tsx') as Record<string, () => Promise<any>>;

const gameRegistry = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/game-registry.generated.json'), 'utf8')).games as { id: string; component: string; file: string }[];
const gameLoaders = import.meta.glob('../../src/components/mind/*.tsx') as Record<string, () => Promise<any>>;
const h1Count = (html: string) => [...html.matchAll(/<h1[\s>]/g)].length;

describe('SSR smoke: every tool renders to HTML in Node', () => {
  it('renders all 478 tools (except those declared client-only)', async () => {
    const failures: { id: string; error: string }[] = [];
    let rendered = 0;
    const measuredOwnH1: string[] = [];
    const quiet = console.error; console.error = () => {};
    try {
      for (const e of registry) {
        if (clientOnly.has(e.id)) continue;
        try {
          const mod = await loaders[`../../${e.file}`]();
          const html = renderToString(React.createElement(mod[e.component]));
          if (html.length < 50) throw new Error('rendered almost nothing');
          if (h1Count(html) > 0) measuredOwnH1.push(e.id);
          rendered++;
        } catch (err: any) {
          failures.push({ id: e.id, error: String(err?.message ?? err).split('\n')[0].slice(0, 140) });
        }
      }
    } finally { console.error = quiet; }
    if (failures.length) console.log('SSR FAILURES (' + failures.length + '):\n' + failures.map((f) => `  ${f.id}: ${f.error}`).join('\n'));
    expect(rendered + clientOnly.size + failures.length).toBe(478);
    expect(failures).toEqual([]);
    if (process.env.DUMP_H1) fs.writeFileSync(process.env.DUMP_H1 + '.tools.json', JSON.stringify(measuredOwnH1.sort())); // maintainers: DUMP_H1=/tmp/x npx vitest run tests/astro/ssrSmoke.test.ts
    // The page shell adds a visually hidden <h1> only for tools that do not render their own.
    // island-policy.json (toolsWithOwnH1) must match what the components actually render.
    expect([...measuredOwnH1].sort(), 'update toolsWithOwnH1 in astro/registry/island-policy.json').toEqual([...(policy.toolsWithOwnH1 ?? [])].sort());
  }, 300000);

  it('renders all 32 games on the server, and gamesWithOwnH1 matches what they render', async () => {
    const failures: string[] = []; const own: string[] = [];
    const quiet = console.error; console.error = () => {};
    try {
      for (const g of gameRegistry) {
        try {
          const mod = await gameLoaders[`../../${g.file}`]();
          const html = renderToString(React.createElement(mod[g.component], { onBack: () => {} }));
          if (html.length < 50) throw new Error('rendered almost nothing');
          if (h1Count(html) > 0) own.push(g.id);
        } catch (err: any) { failures.push(`${g.id}: ${String(err?.message ?? err).split('\n')[0].slice(0, 120)}`); }
      }
    } finally { console.error = quiet; }
    if (process.env.DUMP_H1) fs.writeFileSync(process.env.DUMP_H1 + '.games.json', JSON.stringify(own.sort()));
    expect(failures).toEqual([]);
    expect(own.sort(), 'update gamesWithOwnH1 in astro/registry/island-policy.json').toEqual([...(policy.gamesWithOwnH1 ?? [])].sort());
  }, 120000);
});
