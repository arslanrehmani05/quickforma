import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TOOLS_CATALOG } from '../../src/data/toolsCatalog';
import { config } from '../../middleware.js';

// Tools retired on 2026-12-03 because they depend on figures that change often (platform fees, tax tables, IRS limits,
// exchange rates). Their URLs answer 410 Gone through middleware.js.
const root = path.resolve(__dirname, '../..');
const matcher: string[] = config.matcher;
const retired = matcher.filter((p) => p.startsWith('/tools/')).map((p) => p.slice('/tools/'.length));

describe('retired tools', () => {
  it('lists 33 retired tools, each with its /tools/ URL and its bare legacy slug', () => {
    expect(retired).toHaveLength(33);
    for (const id of retired) expect(matcher).toContain('/' + id);
    expect(matcher).toHaveLength(66);
  });

  it('are gone from the catalog, the component map and the content records', () => {
    const catalogIds = new Set(TOOLS_CATALOG.map((t) => t.id));
    const componentMap = JSON.parse(fs.readFileSync(path.join(root, 'src/data/toolComponentMap.json'), 'utf8'));
    for (const id of retired) {
      expect(catalogIds.has(id), id).toBe(false);
      expect(componentMap[id], id).toBeUndefined();
      for (const type of ['calculator', 'generator', 'developer_utility']) {
        expect(fs.existsSync(path.join(root, 'content/tools', type, id + '.json')), id).toBe(false);
      }
    }
  });

  it('are not redirected by vercel.json (the middleware answers 410 instead)', () => {
    const cfg = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
    for (const r of cfg.redirects) {
      expect(matcher.includes(r.source), r.source).toBe(false);
      expect(matcher.includes(r.destination), r.destination).toBe(false);
    }
  });

  it('are not linked as related tools from any remaining content record', () => {
    const dir = path.join(root, 'content/tools');
    for (const type of fs.readdirSync(dir)) {
      for (const f of fs.readdirSync(path.join(dir, type))) {
        const rec = JSON.parse(fs.readFileSync(path.join(dir, type, f), 'utf8'));
        const related: string[] = rec.content?.relatedEntityIds ?? [];
        for (const id of retired) expect(related.includes(id), `${f} links ${id}`).toBe(false);
      }
    }
  });

  it('answer 410 with a noindex page', async () => {
    const mod = await import('../../middleware.js');
    const res: Response = mod.default();
    expect(res.status).toBe(410);
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
    expect(await res.text()).toContain('This tool has been retired');
  });
});
