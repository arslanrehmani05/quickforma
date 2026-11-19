#!/usr/bin/env node
/**
 * Generates the data-driven tool registry used by the Astro migration:
 *   astro/registry/tool-registry.generated.json
 *
 * Source of truth for slug -> component mapping is the legacy switch in src/App.tsx (read-only here);
 * the catalog (src/data/toolsCatalog.ts) is the source of truth for which tools exist.
 *
 * It also writes one tiny Astro wrapper per tool into astro/tool-islands/<id>.astro (GENERATED, gitignored).
 * Astro can only hydrate components that are imported statically, so each wrapper statically imports its
 * React tool and applies the hydration policy from astro/registry/island-policy.json
 * ("load" | "visible" | "only"; default "load").
 *
 * The script FAILS (exit 1) unless every catalog tool maps to exactly one component whose file exists
 * and exports that component name. It never modifies any file other than the generated JSON.
 *
 * Usage:  node scripts/generate_astro_tool_registry.mjs [--check]
 *   --check   verify only; do not write the generated file
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const checkOnly = process.argv.includes('--check');

// Hydration policy per tool id (default "load"). "only" = client-only render (no SSR), for tools that cannot render on the server.
const policyPath = path.join(root, 'astro/registry/island-policy.json');
const policy = fs.existsSync(policyPath) ? JSON.parse(fs.readFileSync(policyPath, 'utf8')) : { default: 'load', overrides: {} };
const DIRECTIVES = { load: 'client:load', visible: 'client:visible', only: 'client:only="react"' };

const catalogSrc = read('src/data/toolsCatalog.ts');
const appSrc = read('src/App.tsx');

// Catalog tools: entries are JSON-style objects with a 4-space-indented "id" key.
const catalogIds = [...catalogSrc.matchAll(/^ {4}"id": "([a-z0-9-]+)"/gm)].map((m) => m[1]);
const catalogSet = new Set(catalogIds);

// Legacy registry: `case 'slug': return <Component />;`
const cases = new Map();
const duplicates = [];
for (const m of appSrc.matchAll(/case '([a-z0-9:-]+)':\s*return <([A-Za-z0-9]+)/g)) {
  if (cases.has(m[1])) duplicates.push(m[1]);
  cases.set(m[1], m[2]);
}

const problems = [];
if (catalogIds.length !== catalogSet.size) problems.push('catalog contains duplicate ids');
if (duplicates.length) problems.push(`duplicate switch cases: ${duplicates.join(', ')}`);

const entries = [];
for (const id of catalogIds) {
  const component = cases.get(id);
  if (!component) {
    problems.push(`no component registered for catalog tool "${id}"`);
    continue;
  }
  const file = `src/components/tools/${component}.tsx`;
  if (!fs.existsSync(path.join(root, file))) {
    problems.push(`file missing for "${id}": ${file}`);
    continue;
  }
  const exported = new RegExp(`export (const|function) ${component}\\b`).test(read(file));
  if (!exported) problems.push(`"${id}": ${file} does not export ${component}`);
  entries.push({ id, component, file });
}

// Registered slugs that are tools but missing from the catalog (non-tool pages are ignored)
const NON_TOOL = new Set(['business', 'ecommerce', 'marketing', 'operations', 'students', 'science', 'developer', 'developers', 'privacy', 'terms', 'about', 'contact']);
const orphan = [...cases.keys()].filter((k) => !catalogSet.has(k) && !NON_TOOL.has(k));
if (orphan.length) problems.push(`registered but not in catalog: ${orphan.join(', ')}`);

const usedComponents = new Set(entries.map((e) => e.component));
if (usedComponents.size !== entries.length) problems.push('two tools share one component');

if (problems.length) {
  console.error(`Registry verification FAILED (${problems.length} problems):`);
  for (const p of problems.slice(0, 40)) console.error(' -', p);
  process.exit(1);
}

for (const [id, mode] of Object.entries(policy.overrides || {})) {
  if (!catalogSet.has(id)) problems.push(`island-policy references unknown tool "${id}"`);
  if (!DIRECTIVES[mode]) problems.push(`island-policy: invalid mode "${mode}" for "${id}"`);
}
if (problems.length) {
  console.error(`Registry verification FAILED (${problems.length} problems):`);
  for (const p of problems.slice(0, 40)) console.error(' -', p);
  process.exit(1);
}

const out = { generatedFrom: ['src/data/toolsCatalog.ts', 'src/App.tsx'], count: entries.length, tools: entries };
const json = JSON.stringify(out, null, 2) + '\n';
console.log(`Registry verified: ${entries.length} catalog tools, all mapped to existing exported components.`);
if (!checkOnly) {
  const target = path.join(root, 'astro/registry/tool-registry.generated.json');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, json);
  console.log('Wrote astro/registry/tool-registry.generated.json');

  const islandDir = path.join(root, 'astro/tool-islands');
  fs.rmSync(islandDir, { recursive: true, force: true });
  fs.mkdirSync(islandDir, { recursive: true });
  for (const e of entries) {
    const mode = (policy.overrides && policy.overrides[e.id]) || policy.default || 'load';
    const body = `---\n// GENERATED by scripts/generate_astro_tool_registry.mjs - do not edit.\nimport { ${e.component} } from '../../${e.file.replace(/\.tsx$/, '')}';\n---\n<${e.component} ${DIRECTIVES[mode]} />\n`;
    fs.writeFileSync(path.join(islandDir, `${e.id}.astro`), body);
  }
  console.log(`Wrote ${entries.length} island wrappers to astro/tool-islands/`);
}
