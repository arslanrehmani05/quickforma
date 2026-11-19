import fs from 'node:fs';
import path from 'node:path';
import {
  getAllEntityRegistrations,
  getEntityRegistration,
} from '../../data/content/entityRegistry.ts';
import { resolveComponentFilePath } from './contextCollector.ts';
import { EntityKind } from '../../types/content/base.ts';

// ---------------------------------------------------------------------------
// TYPES & INTERFACES (Prompt 7 Specification)
// ---------------------------------------------------------------------------

export type DependencyCategory =
  | 'calculation_engine'   // Math, science, statistics, finance engines
  | 'game_engine'          // Game problem generators, mechanics loops
  | 'shared_template'      // Layout templates (SimpleCalculatorTemplate, etc.)
  | 'ui_presentation'      // ToolHeader, InputField, ResultCard, CopyButton, etc.
  | 'types_interface'      // TypeScript type definitions
  | 'shared_utility';      // Generic helpers

export interface DependencyEdge {
  entityId: string;
  entityKind: EntityKind;
  primaryComponentPath: string;
  dependencyFilePath: string;
  category: DependencyCategory;
  isDirect: boolean;
  dependencyChain: string[];
  importStatement: string;
  lineNumber: number;
  relevantContentSections: string[];
}

export interface DependencyNode {
  filePath: string;
  category: DependencyCategory;
  isShared: boolean;
  dependentCount: number;
  dependentEntityIds: string[];
  relevantContentSections: string[];
}

export interface EntityDependencyMap {
  entityId: string;
  entityKind: EntityKind;
  primaryComponent: string;
  directDependencies: string[];
  transitiveDependencies: string[];
  allDependencies: string[];
  sharedDependencies: string[];
  edges: DependencyEdge[];
}

export interface FileImpactReport {
  filePath: string;
  category: DependencyCategory;
  isShared: boolean;
  dependentCount: number;
  dependentEntities: Array<{
    entityId: string;
    entityKind: EntityKind;
    primaryComponent: string;
    isDirect: boolean;
    dependencyChain: string[];
    affectedContentSections: string[];
    recommendedAction: 'regenerate_content' | 'review_and_regenerate' | 'update_fingerprint_only';
  }>;
  summary: string;
}

export interface DependencyGraphAudit {
  timestamp: string;
  totalEntities: number;
  totalEdges: number;
  uniqueDependencyFiles: number;
  sharedDependencyFiles: number;
  isolatedDependencyFiles: number;
  byCategory: Record<DependencyCategory, number>;
  topSharedDependencies: Array<{
    filePath: string;
    category: DependencyCategory;
    dependentCount: number;
    dependentEntityIds: string[];
  }>;
  summary: string;
}

export interface DependencyDeltaReport {
  addedDependencies: Array<{
    entityId: string;
    filePath: string;
    category: DependencyCategory;
    importStatement: string;
  }>;
  removedDependencies: Array<{
    entityId: string;
    filePath: string;
    category: DependencyCategory;
  }>;
  summary: string;
}

export interface DependencyGraph {
  nodes: Map<string, DependencyNode>;
  entityMaps: Map<string, EntityDependencyMap>;
  fileToEntitiesIndex: Map<string, DependencyEdge[]>;
}

// ---------------------------------------------------------------------------
// PATH RESOLUTION & CATEGORIZATION HELPERS
// ---------------------------------------------------------------------------

/**
 * Normalizes a filesystem path relative to the repository root using forward slashes.
 */
export function normalizeRepoPath(filePath: string, baseDir: string = process.cwd()): string {
  const rel = path.isAbsolute(filePath) ? path.relative(baseDir, filePath) : filePath;
  return rel.split(path.sep).join('/');
}

/**
 * Resolves a relative import path (e.g. '../../utils/calculators/freelanceRate')
 * from a source file into a confirmed on-disk repo relative path.
 */
export function resolveImportFilePath(
  importPath: string,
  sourceFilePath: string,
  baseDir: string = process.cwd()
): string | null {
  // Only process local imports
  if (!importPath.startsWith('.')) return null;

  const sourceAbs = path.isAbsolute(sourceFilePath)
    ? sourceFilePath
    : path.join(baseDir, sourceFilePath);
  const sourceDir = path.dirname(sourceAbs);

  const candidateAbs = path.resolve(sourceDir, importPath);

  // Try candidate as is, then with standard extensions
  const extensions = ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx'];
  for (const ext of extensions) {
    const full = candidateAbs + ext;
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      return normalizeRepoPath(full, baseDir);
    }
  }

  return null;
}

/**
 * Categorizes a dependency file based on its path and purpose in QuickForma.
 */
export function categorizeDependency(filePath: string): DependencyCategory {
  const norm = filePath.split(path.sep).join('/');

  if (
    norm.includes('src/utils/calculators/') ||
    norm.includes('src/utils/science/') ||
    norm.includes('src/utils/math/') ||
    norm.includes('src/utils/finance/')
  ) {
    return 'calculation_engine';
  }

  if (
    norm.includes('src/utils/mindGenerators') ||
    (norm.includes('src/components/mind/') && !norm.includes('Panel'))
  ) {
    return 'game_engine';
  }

  if (norm.includes('src/components/templates/')) {
    return 'shared_template';
  }

  if (
    norm.includes('src/components/ui/') ||
    norm.includes('src/components/common/') ||
    norm.includes('SprintReviewPanel') ||
    norm.includes('src/components/social/') ||
    norm.includes('src/components/legal/')
  ) {
    return 'ui_presentation';
  }

  if (norm.includes('src/types/')) {
    return 'types_interface';
  }

  return 'shared_utility';
}

/**
 * Maps a dependency category to the specific educational content sections it potentially affects.
 */
export function getRelevantContentSectionsForCategory(
  category: DependencyCategory,
  entityKind: EntityKind = 'tool'
): string[] {
  switch (category) {
    case 'calculation_engine':
      return [
        'howItWorks.formula',
        'howItWorks.explanation',
        'workedExample.stepsExplanation',
        'workedExample.finalOutput',
        'interpretResults',
      ];
    case 'game_engine':
      return [
        'scoringMethodology',
        'mechanics',
        'sessionStructure',
        'difficultyProgression',
        'gameplayTips',
      ];
    case 'shared_template':
      return ['howToUse.steps', 'keyFeatures'];
    case 'ui_presentation':
      return ['keyFeatures'];
    case 'types_interface':
      return [];
    case 'shared_utility':
      return entityKind === 'tool'
        ? ['howItWorks.variables', 'howToUse.steps']
        : ['mechanics', 'controls'];
  }
}

// ---------------------------------------------------------------------------
// DEPENDENCY GRAPH BUILDER
// ---------------------------------------------------------------------------

let cachedGraph: DependencyGraph | null = null;
let cachedBaseDir: string | null = null;

/**
 * Parses all import statements from a TypeScript/JavaScript source string,
 * capturing the import specifier, line number, and raw line statement.
 */
function parseImportsFromSource(source: string): Array<{
  importPath: string;
  statement: string;
  lineNumber: number;
}> {
  const imports: Array<{ importPath: string; statement: string; lineNumber: number }> = [];
  const lines = source.split('\n');

  // Match: import ... from '...' or import '...'
  const importRegex = /import\s+(?:[\w*\s{},$]+from\s+)?['"]([^'"]+)['"]/;

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('import ')) {
      const match = trimmed.match(importRegex);
      if (match && match[1]) {
        imports.push({
          importPath: match[1],
          statement: trimmed,
          lineNumber: index + 1,
        });
      }
    }
  });

  return imports;
}

/**
 * Builds the complete QuickForma Dependency Graph across all registered entities.
 * Resolves direct and transitive dependencies using real source code imports.
 */
export function buildDependencyGraph(options?: {
  baseDir?: string;
  refresh?: boolean;
}): DependencyGraph {
  const baseDir = options?.baseDir || process.cwd();

  if (!options?.refresh && cachedGraph && cachedBaseDir === baseDir) {
    return cachedGraph;
  }

  const allRegistrations = getAllEntityRegistrations();
  const nodes = new Map<string, DependencyNode>();
  const entityMaps = new Map<string, EntityDependencyMap>();
  const fileToEntitiesIndex = new Map<string, DependencyEdge[]>();

  // Helper to register an edge into index
  const addEdge = (edge: DependencyEdge) => {
    let list = fileToEntitiesIndex.get(edge.dependencyFilePath);
    if (!list) {
      list = [];
      fileToEntitiesIndex.set(edge.dependencyFilePath, list);
    }
    // Prevent duplicate edges
    if (
      !list.some(
        (e) =>
          e.entityId === edge.entityId &&
          e.dependencyFilePath === edge.dependencyFilePath &&
          e.isDirect === edge.isDirect
      )
    ) {
      list.push(edge);
    }
  };

  for (const reg of allRegistrations) {
    const primaryPath = resolveComponentFilePath(reg.id, reg.entityKind);
    if (!primaryPath) continue;

    const normPrimary = normalizeRepoPath(primaryPath, baseDir);
    const directDepSet = new Set<string>();
    const transitiveDepSet = new Set<string>();
    const entityEdges: DependencyEdge[] = [];

    const absPrimary = path.isAbsolute(primaryPath)
      ? primaryPath
      : path.join(baseDir, primaryPath);

    if (!fs.existsSync(absPrimary)) continue;

    const primarySource = fs.readFileSync(absPrimary, 'utf8');
    const primaryImports = parseImportsFromSource(primarySource);

    // 1. Direct dependencies of the primary component
    for (const imp of primaryImports) {
      const resolved = resolveImportFilePath(imp.importPath, normPrimary, baseDir);
      if (!resolved || resolved === normPrimary) continue;

      directDepSet.add(resolved);
      const category = categorizeDependency(resolved);
      const relevantSections = getRelevantContentSectionsForCategory(category, reg.entityKind);

      const edge: DependencyEdge = {
        entityId: reg.id,
        entityKind: reg.entityKind,
        primaryComponentPath: normPrimary,
        dependencyFilePath: resolved,
        category,
        isDirect: true,
        dependencyChain: [normPrimary, resolved],
        importStatement: imp.statement,
        lineNumber: imp.lineNumber,
        relevantContentSections: relevantSections,
      };

      entityEdges.push(edge);
      addEdge(edge);

      // 2. Transitive dependencies (depth = 1)
      const absDirect = path.join(baseDir, resolved);
      if (fs.existsSync(absDirect)) {
        try {
          const directSource = fs.readFileSync(absDirect, 'utf8');
          const secondaryImports = parseImportsFromSource(directSource);

          for (const secImp of secondaryImports) {
            const secResolved = resolveImportFilePath(secImp.importPath, resolved, baseDir);
            if (
              !secResolved ||
              secResolved === normPrimary ||
              secResolved === resolved ||
              directDepSet.has(secResolved)
            ) {
              continue;
            }

            transitiveDepSet.add(secResolved);
            const secCategory = categorizeDependency(secResolved);
            const secSections = getRelevantContentSectionsForCategory(
              secCategory,
              reg.entityKind
            );

            const transEdge: DependencyEdge = {
              entityId: reg.id,
              entityKind: reg.entityKind,
              primaryComponentPath: normPrimary,
              dependencyFilePath: secResolved,
              category: secCategory,
              isDirect: false,
              dependencyChain: [normPrimary, resolved, secResolved],
              importStatement: secImp.statement,
              lineNumber: secImp.lineNumber,
              relevantContentSections: secSections,
            };

            entityEdges.push(transEdge);
            addEdge(transEdge);
          }
        } catch {
          // Ignore read errors for binary or generated files
        }
      }
    }

    const allDeps = Array.from(new Set([...directDepSet, ...transitiveDepSet]));

    entityMaps.set(reg.id, {
      entityId: reg.id,
      entityKind: reg.entityKind,
      primaryComponent: normPrimary,
      directDependencies: Array.from(directDepSet),
      transitiveDependencies: Array.from(transitiveDepSet),
      allDependencies: allDeps,
      sharedDependencies: [], // Populated in second pass
      edges: entityEdges,
    });
  }

  // Second pass: Populate DependencyNodes and identify shared dependencies
  for (const [depPath, edges] of fileToEntitiesIndex.entries()) {
    const dependentEntityIds = Array.from(new Set(edges.map((e) => e.entityId)));
    const isShared = dependentEntityIds.length >= 2;
    const category = categorizeDependency(depPath);

    nodes.set(depPath, {
      filePath: depPath,
      category,
      isShared,
      dependentCount: dependentEntityIds.length,
      dependentEntityIds,
      relevantContentSections: getRelevantContentSectionsForCategory(category),
    });

    // Mark shared dependencies inside entity maps
    if (isShared) {
      for (const entId of dependentEntityIds) {
        const entMap = entityMaps.get(entId);
        if (entMap && !entMap.sharedDependencies.includes(depPath)) {
          entMap.sharedDependencies.push(depPath);
        }
      }
    }
  }

  cachedGraph = { nodes, entityMaps, fileToEntitiesIndex };
  cachedBaseDir = baseDir;
  return cachedGraph;
}

// ---------------------------------------------------------------------------
// QUERY FUNCTIONS & IMPACT ANALYSIS
// ---------------------------------------------------------------------------

/**
 * Retrieves the complete dependency mapping for a given entity.
 */
export function getDependenciesForEntity(
  entityId: string,
  options?: { baseDir?: string; refresh?: boolean }
): EntityDependencyMap | null {
  const graph = buildDependencyGraph(options);
  return graph.entityMaps.get(entityId) || null;
}

/**
 * Given any file path (e.g. 'src/utils/math/statisticsEngine.ts'), returns all entities
 * that depend on it directly or transitively, along with the affected content sections.
 */
export function findDependentEntities(
  filePath: string,
  options?: { baseDir?: string; refresh?: boolean }
): FileImpactReport {
  const baseDir = options?.baseDir || process.cwd();
  const graph = buildDependencyGraph(options);
  const normPath = normalizeRepoPath(filePath, baseDir);

  const edges = graph.fileToEntitiesIndex.get(normPath) || [];
  const node = graph.nodes.get(normPath);
  const category = node?.category || categorizeDependency(normPath);

  // Group by entityId
  const entityMap = new Map<
    string,
    {
      entityId: string;
      entityKind: EntityKind;
      primaryComponent: string;
      isDirect: boolean;
      dependencyChain: string[];
      affectedContentSections: string[];
      recommendedAction: 'regenerate_content' | 'review_and_regenerate' | 'update_fingerprint_only';
    }
  >();

  for (const edge of edges) {
    let action: 'regenerate_content' | 'review_and_regenerate' | 'update_fingerprint_only' =
      'update_fingerprint_only';

    if (edge.category === 'calculation_engine' || edge.category === 'game_engine') {
      action = 'regenerate_content';
    } else if (edge.category === 'shared_template') {
      action = 'review_and_regenerate';
    }

    if (!entityMap.has(edge.entityId)) {
      entityMap.set(edge.entityId, {
        entityId: edge.entityId,
        entityKind: edge.entityKind,
        primaryComponent: edge.primaryComponentPath,
        isDirect: edge.isDirect,
        dependencyChain: edge.dependencyChain,
        affectedContentSections: edge.relevantContentSections,
        recommendedAction: action,
      });
    } else {
      // Prioritize direct dependency over transitive
      const existing = entityMap.get(edge.entityId)!;
      if (edge.isDirect && !existing.isDirect) {
        existing.isDirect = true;
        existing.dependencyChain = edge.dependencyChain;
      }
    }
  }

  const dependents = Array.from(entityMap.values());
  const isShared = dependents.length >= 2;

  let summary = '';
  if (dependents.length === 0) {
    summary = `File '${normPath}' is not imported by any registered QuickForma tools or games (0 dependents).`;
  } else if (isShared) {
    summary = `File '${normPath}' is a SHARED dependency affecting ${dependents.length} entities (${category}).`;
  } else {
    summary = `File '${normPath}' is an isolated dependency affecting 1 entity: '${dependents[0].entityId}'.`;
  }

  return {
    filePath: normPath,
    category,
    isShared,
    dependentCount: dependents.length,
    dependentEntities: dependents,
    summary,
  };
}

/**
 * Audits the dependency graph across the entire application and computes high-level metrics.
 */
export function auditDependencyGraph(options?: {
  baseDir?: string;
  refresh?: boolean;
}): DependencyGraphAudit {
  const graph = buildDependencyGraph(options);

  const byCategory: Record<DependencyCategory, number> = {
    calculation_engine: 0,
    game_engine: 0,
    shared_template: 0,
    ui_presentation: 0,
    types_interface: 0,
    shared_utility: 0,
  };

  let totalEdges = 0;
  let sharedFiles = 0;
  let isolatedFiles = 0;

  const topShared: Array<{
    filePath: string;
    category: DependencyCategory;
    dependentCount: number;
    dependentEntityIds: string[];
  }> = [];

  for (const node of graph.nodes.values()) {
    byCategory[node.category] = (byCategory[node.category] || 0) + 1;
    totalEdges += node.dependentCount;

    if (node.isShared) {
      sharedFiles++;
      topShared.push({
        filePath: node.filePath,
        category: node.category,
        dependentCount: node.dependentCount,
        dependentEntityIds: node.dependentEntityIds,
      });
    } else {
      isolatedFiles++;
    }
  }

  topShared.sort((a, b) => b.dependentCount - a.dependentCount);

  const summary = `CIS Dependency Graph: ${graph.entityMaps.size} entities, ${totalEdges} dependency links across ${graph.nodes.size} unique files (${sharedFiles} shared, ${isolatedFiles} isolated).`;

  return {
    timestamp: new Date().toISOString(),
    totalEntities: graph.entityMaps.size,
    totalEdges,
    uniqueDependencyFiles: graph.nodes.size,
    sharedDependencyFiles: sharedFiles,
    isolatedDependencyFiles: isolatedFiles,
    byCategory,
    topSharedDependencies: topShared.slice(0, 15),
    summary,
  };
}

/**
 * Detects differences in dependency links between two graph snapshots (e.g. before/after code edits).
 */
export function detectDependencyChanges(
  oldGraph: DependencyGraph,
  newGraph: DependencyGraph
): DependencyDeltaReport {
  const addedDependencies: DependencyDeltaReport['addedDependencies'] = [];
  const removedDependencies: DependencyDeltaReport['removedDependencies'] = [];

  // 1. Check for removed dependencies
  for (const [entityId, oldMap] of oldGraph.entityMaps.entries()) {
    const newMap = newGraph.entityMaps.get(entityId);
    if (!newMap) continue;

    const newDepSet = new Set(newMap.allDependencies);
    for (const oldDep of oldMap.allDependencies) {
      if (!newDepSet.has(oldDep)) {
        const edge = oldMap.edges.find((e) => e.dependencyFilePath === oldDep);
        removedDependencies.push({
          entityId,
          filePath: oldDep,
          category: edge?.category || categorizeDependency(oldDep),
        });
      }
    }
  }

  // 2. Check for added dependencies
  for (const [entityId, newMap] of newGraph.entityMaps.entries()) {
    const oldMap = oldGraph.entityMaps.get(entityId);
    if (!oldMap) continue;

    const oldDepSet = new Set(oldMap.allDependencies);
    for (const newDep of newMap.allDependencies) {
      if (!oldDepSet.has(newDep)) {
        const edge = newMap.edges.find((e) => e.dependencyFilePath === newDep);
        addedDependencies.push({
          entityId,
          filePath: newDep,
          category: edge?.category || categorizeDependency(newDep),
          importStatement: edge?.importStatement || `import ... from '${newDep}'`,
        });
      }
    }
  }

  const summary = `Dependency Delta: ${addedDependencies.length} added, ${removedDependencies.length} removed.`;

  return {
    addedDependencies,
    removedDependencies,
    summary,
  };
}

