import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getEntityRegistration } from '../../data/content/entityRegistry.ts';
import { ContentType, EntityKind } from '../../types/content/base.ts';

export interface SourceInventoryItem {
  filePath: string;
  fingerprintSha256: string;
  charCount: number;
  role?: 'primary_component' | 'secondary_utility' | 'template_dependency';
}

export interface GroundingContext {
  entityId: string;
  entityName: string;
  entityKind: EntityKind;
  contentType: ContentType;
  category: string;
  subcategory?: string;
  pillar: string;
  sources: SourceInventoryItem[];
  primaryComponentSource: string;
  utilitySource?: string;
  extractedInputs: string[];
  extractedOutputs: string[];
  extractedFormulasOrRules: string[];
  extractedValidationRules: string[];
  extractedModesAndOptions: string[];
}

/**
 * Computes SHA-256 fingerprint for a string payload.
 */
export function computeSha256(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

/**
 * Resolves the absolute project root.
 */
function getProjectRoot(): string {
  return process.cwd();
}

/**
 * Scans App.tsx or MindPage.tsx to discover the exact component source file for an entity ID.
 */
export function resolveComponentFilePath(entityId: string, entityKind: EntityKind): string | null {
  const root = getProjectRoot();

  if (entityKind === 'tool') {
    const appPath = path.join(root, 'src', 'App.tsx');
    if (!fs.existsSync(appPath)) return null;
    const appText = fs.readFileSync(appPath, 'utf8');

    // Find: case 'entityId': return <ComponentName
    const caseRegex = new RegExp(`case\\s+['"]${entityId}['"]:\\s*return\\s*<([A-Za-z0-9_]+)`, 'm');
    const caseMatch = appText.match(caseRegex);
    if (!caseMatch) return null;

    const componentName = caseMatch[1];

    // Find import: import { ComponentName } from './components/tools/FileName'
    const importRegex = new RegExp(`import\\s*\\{[^}]*\\b${componentName}\\b[^}]*\\}\\s*from\\s*['"]\\./components/tools/([^'"]+)['"]`, 'm');
    const importMatch = appText.match(importRegex);
    if (!importMatch) {
      const directPath = path.join(root, 'src', 'components', 'tools', `${componentName}.tsx`);
      if (fs.existsSync(directPath)) return directPath;
      return null;
    }

    const fileName = importMatch[1];
    const resolvedPath = path.join(root, 'src', 'components', 'tools', fileName.endsWith('.tsx') ? fileName : `${fileName}.tsx`);
    if (fs.existsSync(resolvedPath)) return resolvedPath;
  } else if (entityKind === 'game') {
    const mindPagePath = path.join(root, 'src', 'pages', 'MindPage.tsx');
    if (!fs.existsSync(mindPagePath)) return null;
    const mindText = fs.readFileSync(mindPagePath, 'utf8');

    // Find: case 'entityId': return <GameComponentName
    const caseRegex = new RegExp(`case\\s+['"]${entityId}['"]:\\s*return\\s*<([A-Za-z0-9_]+)`, 'm');
    const caseMatch = mindText.match(caseRegex);
    if (!caseMatch) return null;

    const componentName = caseMatch[1];

    // Find import: import { GameComponentName } from '../components/mind/FileName'
    const importRegex = new RegExp(`import\\s*\\{[^}]*\\b${componentName}\\b[^}]*\\}\\s*from\\s*['"]\\.\\./components/mind/([^'"]+)['"]`, 'm');
    const importMatch = mindText.match(importRegex);
    if (!importMatch) {
      const directPath = path.join(root, 'src', 'components', 'mind', `${componentName}.tsx`);
      if (fs.existsSync(directPath)) return directPath;
      return null;
    }

    const fileName = importMatch[1];
    const resolvedPath = path.join(root, 'src', 'components', 'mind', fileName.endsWith('.tsx') ? fileName : `${fileName}.tsx`);
    if (fs.existsSync(resolvedPath)) return resolvedPath;
  }

  return null;
}

/** Shared helpers that only format numbers for display. They are not grounding material for the educational content. */
const DISPLAY_ONLY_UTILS = /utils\/formatNumber(\.ts)?$/;

/**
 * Resolves secondary utility, template, or shared calculation files imported in the component.
 */
export function resolveDependencyFilePaths(primarySource: string, componentPath: string): string[] {
  const root = getProjectRoot();
  const dirName = path.dirname(componentPath);
  const resolvedPaths: Set<string> = new Set();

  // 1. Utilities: from '../../utils/...'
  const utilRegex = /from\s+['"](\.\.\/\.\.\/utils\/[^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = utilRegex.exec(primarySource)) !== null) {
    const relPath = match[1];
    if (DISPLAY_ONLY_UTILS.test(relPath)) continue; // on-screen number formatting is not calculation logic: it must not make every tool's content look stale
    const candidate = path.resolve(dirName, relPath.endsWith('.ts') ? relPath : `${relPath}.ts`);
    if (fs.existsSync(candidate)) {
      resolvedPaths.add(candidate);
    }
  }

  // 2. Templates: from '../templates/...'
  const templateRegex = /from\s+['"](\.\.\/templates\/[^'"]+)['"]/g;
  while ((match = templateRegex.exec(primarySource)) !== null) {
    const relPath = match[1];
    const candidate = path.resolve(dirName, relPath.endsWith('.tsx') ? relPath : `${relPath}.tsx`);
    if (fs.existsSync(candidate)) {
      resolvedPaths.add(candidate);
    }
  }

  // 3. Shared Mind panels: from './SprintReviewPanel'
  const sprintPanelRegex = /from\s+['"](\.\/SprintReviewPanel[^'"]*)['"]/g;
  while ((match = sprintPanelRegex.exec(primarySource)) !== null) {
    const relPath = match[1];
    const candidate = path.resolve(dirName, relPath.endsWith('.tsx') ? relPath : `${relPath}.tsx`);
    if (fs.existsSync(candidate)) {
      resolvedPaths.add(candidate);
    }
  }

  return Array.from(resolvedPaths);
}

/**
 * Backward compatibility helper for single utility resolution.
 */
export function resolveUtilityFilePath(primarySource: string): string | null {
  const root = getProjectRoot();
  const dummyComponentPath = path.join(root, 'src', 'components', 'tools', 'Component.tsx');
  const deps = resolveDependencyFilePaths(primarySource, dummyComponentPath);
  const util = deps.find((p) => p.includes('utils'));
  return util || null;
}

/**
 * Inspects source code to extract input field labels and state variables.
 */
function extractInputsFromSource(source: string): string[] {
  const inputs: Set<string> = new Set();

  // Match: label className="...">{LabelText}</label>
  const labelRegex = /<label[^>]*>([^<]+)<\/label>/g;
  let match: RegExpExecArray | null;
  while ((match = labelRegex.exec(source)) !== null) {
    const text = match[1].trim();
    if (text && !text.includes('{')) {
      inputs.add(text);
    }
  }

  // Match: const [val, setVal] = useState(...)
  const stateRegex = /const\s+\[([A-Za-z0-9_]+),\s*set[A-Za-z0-9_]+\]\s*=\s*useState/g;
  while ((match = stateRegex.exec(source)) !== null) {
    inputs.add(`State: ${match[1]}`);
  }

  return Array.from(inputs).slice(0, 15);
}

/**
 * Inspects source code to extract output labels and result keys.
 */
function extractOutputsFromSource(source: string): string[] {
  const outputs: Set<string> = new Set();

  // Match destructuring from calcResult: const { a, b, c } = calcResult;
  const destructureRegex = /const\s+\{([^}]+)\}\s*=\s*calcResult/m;
  const destructureMatch = source.match(destructureRegex);
  if (destructureMatch) {
    destructureMatch[1].split(',').forEach((k) => {
      const clean = k.trim();
      if (clean && !clean.startsWith('is') && !clean.startsWith('error')) {
        outputs.add(clean);
      }
    });
  }

  // Match common output span texts: <span className="...">{OutputTitle}</span>
  const spanRegex = /<span[^>]*text-\[[0-9]+px\][^>]*>([^<]+)<\/span>/g;
  let match: RegExpExecArray | null;
  while ((match = spanRegex.exec(source)) !== null) {
    const text = match[1].trim();
    if (text && text.length < 40 && !text.includes('{')) {
      outputs.add(text);
    }
  }

  return Array.from(outputs).slice(0, 10);
}

/**
 * Extracts validation rules (min, max, step, required, validation checks) from source code.
 */
function extractValidationRulesFromSource(source: string): string[] {
  const rules: Set<string> = new Set();

  // Extract min / max constraints
  const minMatches = source.matchAll(/min=["']?([0-9.]+)["']?/g);
  for (const m of minMatches) {
    rules.add(`Minimum value: ${m[1]}`);
  }

  const maxMatches = source.matchAll(/max=["']?([0-9.]+)["']?/g);
  for (const m of maxMatches) {
    rules.add(`Maximum value: ${m[1]}`);
  }

  // Extract error message texts
  const errorMsgMatches = source.matchAll(/errorMessage:\s*['"]([^'"]+)['"]/g);
  for (const m of errorMsgMatches) {
    rules.add(`Constraint: ${m[1]}`);
  }

  // Extract validation conditions
  const ifConditions = source.matchAll(/if\s*\(([^)]{5,40})\)\s*\{[^}]*error/g);
  for (const m of ifConditions) {
    rules.add(`Validation check: ${m[1].trim()}`);
  }

  return Array.from(rules).slice(0, 8);
}

/**
 * Extracts options, dropdown selections, and modes from source code.
 */
function extractModesAndOptionsFromSource(source: string): string[] {
  const options: Set<string> = new Set();

  // Match <option value="...">Label</option>
  const optionMatches = source.matchAll(/<option[^>]*value=['"]([^'"]+)['"][^>]*>([^<]+)<\/option>/g);
  for (const m of optionMatches) {
    options.add(`${m[2].trim()} (${m[1]})`);
  }

  // Match mode selectors: modes={[...]}
  const modePillMatches = source.matchAll(/label:\s*['"]([^'"]+)['"],\s*value:\s*['"]([^'"]+)['"]/g);
  for (const m of modePillMatches) {
    options.add(`Mode: ${m[1]} (${m[2]})`);
  }

  return Array.from(options).slice(0, 10);
}

/**
 * Collects complete ground-truth context for an entity from the codebase.
 */
export function collectGroundingContext(entityId: string): GroundingContext {
  const registration = getEntityRegistration(entityId);
  if (!registration) {
    throw new Error(`Entity '${entityId}' not found in authoritative ENTITY_REGISTRY.`);
  }

  const componentPath = resolveComponentFilePath(entityId, registration.entityKind);
  if (!componentPath || !fs.existsSync(componentPath)) {
    throw new Error(
      `Could not resolve component source file for entity '${entityId}' (${registration.entityKind}).`
    );
  }

  const primarySource = fs.readFileSync(componentPath, 'utf8');
  const sources: SourceInventoryItem[] = [
    {
      filePath: path.relative(getProjectRoot(), componentPath),
      fingerprintSha256: computeSha256(primarySource),
      charCount: primarySource.length,
      role: 'primary_component',
    },
  ];

  const depPaths = resolveDependencyFilePaths(primarySource, componentPath);
  const utilityContents: string[] = [];

  for (const depPath of depPaths) {
    const depSource = fs.readFileSync(depPath, 'utf8');
    const relDepPath = path.relative(getProjectRoot(), depPath);
    const role: 'template_dependency' | 'secondary_utility' = relDepPath.includes('templates')
      ? 'template_dependency'
      : 'secondary_utility';

    sources.push({
      filePath: relDepPath,
      fingerprintSha256: computeSha256(depSource),
      charCount: depSource.length,
      role,
    });
    utilityContents.push(depSource);
  }

  const utilitySource = utilityContents.length > 0 ? utilityContents.join('\n\n') : undefined;

  const extractedInputs = extractInputsFromSource(primarySource);
  const extractedOutputs = extractOutputsFromSource(primarySource);
  const extractedValidationRules = extractValidationRulesFromSource(primarySource);
  const extractedModesAndOptions = extractModesAndOptionsFromSource(primarySource);

  // Extract core calculation or game loop hints
  const extractedRules: string[] = [];
  if (utilitySource) {
    const commentLines = utilitySource
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('//') || l.startsWith('*'))
      .slice(0, 10);
    extractedRules.push(...commentLines);
  }

  // Extract inline formulas from component (e.g. const profit = ... )
  const inlineFormulas = primarySource.matchAll(/const\s+([A-Za-z0-9_]+)\s*=\s*([^;]{8,80});/g);
  for (const m of inlineFormulas) {
    const expr = m[2].trim();
    if (
      (expr.includes('+') || expr.includes('-') || expr.includes('*') || expr.includes('/')) &&
      !expr.includes('useState') &&
      !expr.includes('useMemo') &&
      !expr.includes('require')
    ) {
      extractedRules.push(`${m[1]} = ${expr}`);
    }
  }

  return {
    entityId: registration.id,
    entityName: registration.name,
    entityKind: registration.entityKind,
    contentType: registration.contentType,
    category: registration.category,
    subcategory: registration.subcategory,
    pillar: registration.pillar,
    sources,
    primaryComponentSource: primarySource,
    utilitySource,
    extractedInputs,
    extractedOutputs,
    extractedFormulasOrRules: Array.from(new Set(extractedRules)).slice(0, 10),
    extractedValidationRules,
    extractedModesAndOptions,
  };
}
