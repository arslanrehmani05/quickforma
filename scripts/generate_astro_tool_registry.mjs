#!/usr/bin/env node
/**
 * Generates the data-driven registries used by the Astro migration:
 *   astro/registry/tool-registry.generated.json   (511 tools)
 *   astro/registry/game-registry.generated.json   (32 Mind Suite games)
 *
 * Sources of truth (read-only here):
 *   - tools: src/data/toolsCatalog.ts (which tools exist) + the legacy switch in src/App.tsx (slug -> component)
 *   - games: src/data/mindGamesCatalog.ts (which games exist) + the legacy switch in src/pages/MindPage.tsx
 *
 * It also writes GENERATED (gitignored) island wrappers:
 *   astro/tool-islands/<id>.astro            static import of the React tool + hydration directive
 *   astro/game-islands/<id>.astro            static import of the game wrapper + hydration directive
 *   astro/game-islands/<id>.island.tsx       React wrapper that supplies the legacy `onBack` callback
 * Astro can only hydrate components imported statically, hence one tiny wrapper per tool/game.
 * Hydration policy comes from astro/registry/island-policy.json ("load" | "visible" | "only").
 *
 * The script FAILS (exit 1) unless every catalog tool/game maps to exactly one existing exported component.
 * It never modifies any file other than the generated outputs above.
 *
 * Usage:  node scripts/generate_astro_tool_registry.mjs [--check]
 *   --check   verify only; do not write generated files
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const checkOnly = process.argv.includes('--check');
const problems = [];

const policyPath = path.join(root, 'astro/registry/island-policy.json');
const policy = fs.existsSync(policyPath) ? JSON.parse(fs.readFileSync(policyPath, 'utf8')) : {};
const DIRECTIVES = { load: 'client:load', visible: 'client:visible', only: 'client:only="react"' };
const modeFor = (id, defaultMode, overrides) => (overrides && overrides[id]) || defaultMode || 'load';

// ---------------------------------------------------------------- tools
const catalogSrc = read('src/data/toolsCatalog.ts');
const appSrc = read('src/App.tsx');
const toolIds = [...catalogSrc.matchAll(/^ {4}"id": "([a-z0-9-]+)"/gm)].map((m) => m[1]);
const toolSet = new Set(toolIds);
if (toolIds.length !== toolSet.size) problems.push('catalog contains duplicate tool ids');

const toolCases = new Map();
for (const m of appSrc.matchAll(/case '([a-z0-9:-]+)':\s*return <([A-Za-z0-9]+)/g)) {
  if (toolCases.has(m[1])) problems.push(`duplicate switch case: ${m[1]}`);
  toolCases.set(m[1], m[2]);
}

const toolEntries = [];
for (const id of toolIds) {
  const component = toolCases.get(id);
  if (!component) { problems.push(`no component registered for catalog tool "${id}"`); continue; }
  const file = `src/components/tools/${component}.tsx`;
  if (!fs.existsSync(path.join(root, file))) { problems.push(`file missing for "${id}": ${file}`); continue; }
  if (!new RegExp(`export (const|function) ${component}\\b`).test(read(file))) problems.push(`"${id}": ${file} does not export ${component}`);
  toolEntries.push({ id, component, file, ownH1: (policy.toolsWithOwnH1 || []).includes(id) });
}
const NON_TOOL = new Set(['business', 'ecommerce', 'marketing', 'operations', 'students', 'science', 'developer', 'developers', 'privacy', 'terms', 'about', 'contact']);
const orphan = [...toolCases.keys()].filter((k) => !toolSet.has(k) && !NON_TOOL.has(k));
if (orphan.length) problems.push(`registered but not in catalog: ${orphan.join(', ')}`);
if (new Set(toolEntries.map((e) => e.component)).size !== toolEntries.length) problems.push('two tools share one component');

// ---------------------------------------------------------------- games
const gameCatalogSrc = read('src/data/mindGamesCatalog.ts');
const mindSrc = read('src/pages/MindPage.tsx');
const gameIds = [...gameCatalogSrc.matchAll(/^\s+id: '([a-z0-9-]+)',\n\s+title:/gm)].map((m) => m[1]);
const gameSet = new Set(gameIds);
if (gameIds.length !== gameSet.size) problems.push('mind catalog contains duplicate game ids');
const gameCases = new Map();
for (const m of mindSrc.matchAll(/case '([a-z0-9-]+)': return <([A-Za-z0-9]+) onBack/g)) gameCases.set(m[1], m[2]);

const gameEntries = [];
for (const id of gameIds) {
  const component = gameCases.get(id);
  if (!component) { problems.push(`no component registered for game "${id}"`); continue; }
  const file = `src/components/mind/${component}.tsx`;
  if (!fs.existsSync(path.join(root, file))) { problems.push(`file missing for game "${id}": ${file}`); continue; }
  if (!new RegExp(`export (const|function) ${component}\\b`).test(read(file))) problems.push(`game "${id}": ${file} does not export ${component}`);
  gameEntries.push({ id, component, file, ownH1: (policy.gamesWithOwnH1 || []).includes(id) });
}
for (const k of gameCases.keys()) if (!gameSet.has(k)) problems.push(`game case not in catalog: ${k}`);

// ---------------------------------------------------------------- policy validation
for (const [id, mode] of Object.entries(policy.overrides || {})) {
  if (!toolSet.has(id)) problems.push(`island-policy.overrides references unknown tool "${id}"`);
  if (!DIRECTIVES[mode]) problems.push(`island-policy: invalid mode "${mode}" for tool "${id}"`);
}
for (const id of policy.toolsWithOwnH1 || []) if (!toolSet.has(id)) problems.push(`island-policy.toolsWithOwnH1 references unknown tool "${id}"`);
for (const id of policy.gamesWithOwnH1 || []) if (!gameSet.has(id)) problems.push(`island-policy.gamesWithOwnH1 references unknown game "${id}"`);
for (const [id, mode] of Object.entries(policy.gameOverrides || {})) {
  if (!gameSet.has(id)) problems.push(`island-policy.gameOverrides references unknown game "${id}"`);
  if (!DIRECTIVES[mode]) problems.push(`island-policy: invalid mode "${mode}" for game "${id}"`);
}

if (problems.length) {
  console.error(`Registry verification FAILED (${problems.length} problems):`);
  for (const p of problems.slice(0, 40)) console.error(' -', p);
  process.exit(1);
}
console.log(`Registry verified: ${toolEntries.length} catalog tools and ${gameEntries.length} games, all mapped to existing exported components.`);
if (checkOnly) process.exit(0);

// ---------------------------------------------------------------- write
const write = (rel, content) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); };
write('astro/registry/tool-registry.generated.json', JSON.stringify({ generatedFrom: ['src/data/toolsCatalog.ts', 'src/App.tsx'], count: toolEntries.length, tools: toolEntries }, null, 2) + '\n');
write('astro/registry/game-registry.generated.json', JSON.stringify({ generatedFrom: ['src/data/mindGamesCatalog.ts', 'src/pages/MindPage.tsx'], count: gameEntries.length, games: gameEntries }, null, 2) + '\n');

// Legacy URL aliases that the old client-side router accepted. NOT applied anywhere yet: this is the reviewed
// input for real 301 redirects in the host configuration at cutover (vercel.json is not touched in this stage).
const redirects = [
  { from: '/developer', to: '/developers', note: 'legacy alias of the Developer hub' },
  { from: '/tools/science', to: '/science', note: 'hub id that leaked into the legacy sitemap as a tool URL' },
  { from: '/tools/developers', to: '/developers', note: 'hub id that leaked into the legacy sitemap as a tool URL' },
  { from: '/blog', to: '/encyclopedia', note: 'legacy blog/ledger URLs map to the Encyclopedia index (also /blog/*, /ledger, /ledger/*, /category/*)' },
  ...toolEntries.map((e) => ({ from: `/${e.id}`, to: `/tools/${e.id}`, note: 'bare tool slug accepted by the legacy router' })),
  ...gameEntries.map((e) => ({ from: `/mind?game=${e.id}`, to: `/mind/${e.id}`, note: 'legacy game query URL (needs a query-aware redirect rule)' })),
];
write('astro/registry/redirect-map.generated.json', JSON.stringify({ count: redirects.length, redirects }, null, 2) + '\n');

fs.rmSync(path.join(root, 'astro/tool-islands'), { recursive: true, force: true });
for (const e of toolEntries) {
  const mode = modeFor(e.id, policy.default, policy.overrides);
  write(`astro/tool-islands/${e.id}.astro`, `---\n// GENERATED by scripts/generate_astro_tool_registry.mjs - do not edit.\nimport { ${e.component} } from '../../${e.file.replace(/\.tsx$/, '')}';\n---\n<${e.component} ${DIRECTIVES[mode]} />\n`);
}
fs.rmSync(path.join(root, 'astro/game-islands'), { recursive: true, force: true });
for (const e of gameEntries) {
  const mode = modeFor(e.id, policy.gamesDefault, policy.gameOverrides);
  write(`astro/game-islands/${e.id}.island.tsx`, `// GENERATED by scripts/generate_astro_tool_registry.mjs - do not edit.\n// Supplies the legacy \`onBack\` callback (a function cannot be passed as a prop from an .astro page).\nimport React from 'react';\nimport { ${e.component} } from '../../${e.file.replace(/\.tsx$/, '')}';\n\nexport default function Island() {\n  return <${e.component} onBack={() => window.location.assign('/mind')} />;\n}\n`);
  write(`astro/game-islands/${e.id}.astro`, `---\n// GENERATED by scripts/generate_astro_tool_registry.mjs - do not edit.\nimport Island from './${e.id}.island.tsx';\n---\n<Island ${DIRECTIVES[mode]} />\n`);
}
console.log(`Wrote registries and ${toolEntries.length} tool + ${gameEntries.length} game island wrappers.`);
