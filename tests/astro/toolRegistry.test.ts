import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { TOOLS_CATALOG } from '../../src/data/toolsCatalog';
import { PILOT_TOOL_IDS } from '../../astro/registry/tools';

const root = process.cwd();
const registryPath = path.join(root, 'astro/registry/tool-registry.generated.json');
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8')) as {
  count: number;
  tools: { id: string; component: string; file: string }[];
};

describe('Astro tool registry (generated)', () => {
  it('generator verification passes (every catalog tool maps to an existing exported component)', () => {
    const out = execFileSync('node', ['scripts/generate_astro_tool_registry.mjs', '--check'], { cwd: root, encoding: 'utf8' });
    expect(out).toContain('Registry verified: 511 catalog tools');
  });

  it('accounts for all 511 catalog tools, exactly once each', () => {
    expect(TOOLS_CATALOG).toHaveLength(511);
    expect(registry.count).toBe(511);
    expect(registry.tools).toHaveLength(511);
    const ids = registry.tools.map((t) => t.id);
    expect(new Set(ids).size).toBe(511);
    expect(new Set(ids)).toEqual(new Set(TOOLS_CATALOG.map((t) => t.id)));
  });

  it('every entry points to an existing file that exports the named component', () => {
    for (const e of registry.tools) {
      const file = path.join(root, e.file);
      expect(fs.existsSync(file), `${e.id}: missing ${e.file}`).toBe(true);
      expect(new RegExp(`export (const|function) ${e.component}\\b`).test(fs.readFileSync(file, 'utf8')), `${e.id}: ${e.component} not exported`).toBe(true);
    }
  });

  it('matches the legacy App.tsx switch exactly (no drift between the two registries)', () => {
    const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    const legacy = new Map<string, string>();
    for (const m of app.matchAll(/case '([a-z0-9:-]+)':\s*return <([A-Za-z0-9]+)/g)) legacy.set(m[1], m[2]);
    for (const e of registry.tools) expect(legacy.get(e.id), `${e.id}`).toBe(e.component);
  });

  it('includes the three pilot tools', () => {
    const ids = new Set(registry.tools.map((t) => t.id));
    for (const id of PILOT_TOOL_IDS) expect(ids.has(id), id).toBe(true);
    expect(PILOT_TOOL_IDS).toEqual(['freelance-hourly-rate-calculator', 'roi-calculator', 'sales-tax-calculator']);
  });

  it('island policy is valid (known tool ids and modes only)', () => {
    const policy = JSON.parse(fs.readFileSync(path.join(root, 'astro/registry/island-policy.json'), 'utf8'));
    const ids = new Set(registry.tools.map((t) => t.id));
    expect(['load', 'visible', 'only']).toContain(policy.default);
    for (const [id, mode] of Object.entries(policy.overrides ?? {})) {
      expect(ids.has(id), `unknown id ${id}`).toBe(true);
      expect(['load', 'visible', 'only']).toContain(mode);
    }
  });

  it('generated island wrappers (when present) cover all 511 tools with a static import and a hydration directive', () => {
    const dir = path.join(root, 'astro/tool-islands');
    if (!fs.existsSync(dir)) return; // generated at build time; skipped on a fresh checkout before `npm run astro:registry`
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.astro'));
    expect(files).toHaveLength(511);
    for (const e of registry.tools) {
      const src = fs.readFileSync(path.join(dir, `${e.id}.astro`), 'utf8');
      expect(src).toContain(`import { ${e.component} } from`);
      expect(src).toMatch(new RegExp(`<${e.component} client:(load|visible|only="react") />`));
    }
  });
});
