import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import {
  getEntityRegistration,
  getAllEntityRegistrations,
  ENTITY_REGISTRY,
} from '../../data/content/entityRegistry.ts';
import { collectGroundingContext, SourceInventoryItem, computeSha256 } from './contextCollector.ts';
import { readContentRecord, StoredContentRecord } from './recordWriter.ts';
import { ContentType, EntityKind } from '../../types/content/base.ts';
import { TOOLS_CATALOG } from '../../data/toolsCatalog.ts';
import { MIND_GAMES_CATALOG } from '../../data/mindGamesCatalog.ts';
import { ToolMetadata } from '../../types/index.ts';
import { MindGameMeta } from '../../types/mindExpanded.ts';
import {
  findDependentEntities,
  getDependenciesForEntity,
  categorizeDependency,
  DependencyCategory,
  FileImpactReport,
} from './dependencyGraph.ts';

// ---------------------------------------------------------------------------
// TYPES & INTERFACES (Prompt 6 Specification)
// ---------------------------------------------------------------------------

export type FileDriftStatus =
  | 'unchanged'
  | 'modified'
  | 'added'
  | 'missing'
  | 'removed_dependency';

export type ChangeClassification =
  | 'critical'
  | 'material'
  | 'minor'
  | 'non_impacting';

export type RecommendedAction =
  | 'regenerate_content'
  | 'review_and_regenerate'
  | 'update_fingerprint_only'
  | 'no_action';

export interface FileDriftDetail {
  filePath: string;
  role: 'primary_component' | 'secondary_utility' | 'template_dependency';
  status: FileDriftStatus;
  storedSha256?: string;
  currentSha256?: string;
}

export interface SourceDiffAnalysis {
  filePath: string;
  role: 'primary_component' | 'secondary_utility' | 'template_dependency';
  classification: ChangeClassification;
  reasons: string[];
  affectedSections: string[];
  requiresHumanReview: boolean;
  recommendedAction: RecommendedAction;
  isSharedDependency?: boolean;
  dependentEntitiesCount?: number;
  sharedWithEntities?: string[];
  dependencyCategory?: DependencyCategory;
  details: {
    formattingOnly: boolean;
    stylingOnly: boolean;
    inputsChanged: boolean;
    formulasChanged: boolean;
    validationChanged: boolean;
    gameplayChanged: boolean;
    linesChanged: { added: number; removed: number };
  };
}

export interface SourceDriftReport {
  entityId: string;
  entityKind: EntityKind;
  contentType: ContentType;
  recordKey: string;
  hasRecord: boolean;
  isDrifted: boolean;
  status: 'no_record' | 'up_to_date' | 'drift_detected';
  storedRecordDate?: string;
  provider?: string;
  isDevelopmentMock?: boolean;
  details: {
    unchangedFiles: string[];
    modifiedFiles: string[];
    addedFiles: string[];
    missingFiles: string[];
    removedDependencies: string[];
    fileDrifts: FileDriftDetail[];
  };
  summary: string;
}

export interface ComprehensiveChangeReport {
  entityId: string;
  entityKind: EntityKind;
  contentType: ContentType;
  recordKey: string;
  hasRecord: boolean;
  isDrifted: boolean;
  status: 'no_record' | 'up_to_date' | 'drift_detected';
  overallClassification: ChangeClassification;
  overallRecommendedAction: RecommendedAction;
  requiresHumanReview: boolean;
  affectedSections: string[];
  fileAnalyses: SourceDiffAnalysis[];
  summary: string;
}

export interface DetectedNewEntity {
  id: string;
  name: string;
  entityKind: EntityKind;
  inferredContentType: ContentType;
  category: string;
  status: 'awaiting_initial_generation';
  action: 'register_and_generate';
}

export interface DetectedRemovedEntity {
  id: string;
  name?: string;
  entityKind: EntityKind;
  recordKey?: string;
  hasOnDiskRecord: boolean;
  action: 'preserve_content_do_not_delete';
}

export interface DetectedRenamedEntity {
  oldId: string;
  newId: string;
  entityKind: EntityKind;
  reason: 'identical_component_file' | 'slug_similarity' | 'matching_name';
  confidence: number;
  onDiskRecordKey?: string;
  action: 'migrate_record_key_with_review';
}

export interface DetectedClassificationDrift {
  id: string;
  field: 'category' | 'subcategory' | 'pillar' | 'contentType';
  catalogValue: string;
  registryValue: string;
  recordValue?: string;
}

export interface OrphanedRecordDetail {
  recordKey: string;
  entityId: string;
  entityKind: EntityKind;
  contentType: ContentType;
  generatedAt?: string;
  action: 'preserve_record';
}

export interface CatalogChangeReport {
  timestamp: string;
  catalogsCount: { tools: number; games: number; total: number };
  registryCount: number;
  onDiskRecordsCount: number;
  newEntities: DetectedNewEntity[];
  removedEntities: DetectedRemovedEntity[];
  renamedEntities: DetectedRenamedEntity[];
  classificationDrifts: DetectedClassificationDrift[];
  orphanedRecords: OrphanedRecordDetail[];
}

export interface LibraryDriftSummary {
  totalChecked: number;
  withRecord: number;
  withoutRecord: number;
  upToDate: number;
  drifted: number;
  driftedEntities: Array<{
    entityId: string;
    modified: string[];
    added: string[];
    missing: string[];
  }>;
}

export interface SystemChangeAudit {
  timestamp: string;
  catalogChanges: CatalogChangeReport;
  implementationDrift: {
    totalChecked: number;
    upToDate: number;
    critical: number;
    material: number;
    minor: number;
    nonImpacting: number;
    noRecord: number;
    driftedEntities: Array<{
      entityId: string;
      classification: ChangeClassification;
      affectedSections: string[];
      action: RecommendedAction;
      requiresHumanReview: boolean;
    }>;
    sharedDependenciesImpact?: Array<{
      filePath: string;
      category: DependencyCategory;
      dependentCount: number;
      dependentEntityIds: string[];
    }>;
  };
  summary: string;
}

// ---------------------------------------------------------------------------
// SEMANTIC SOURCE CODE NORMALIZATION & CLASSIFICATION
// ---------------------------------------------------------------------------

/**
 * Strips comments and normalizes internal whitespace to detect formatting-only changes.
 */
export function stripCommentsAndWhitespace(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '') // strip multi-line comments
    .replace(/\/\/.*$/gm, '')           // strip single-line comments
    .replace(/\s+/g, ' ')               // normalize whitespace
    .trim();
}

/**
 * Strips CSS/Tailwind classes and styling JSX attributes to isolate logic from visual appearance.
 */
export function stripStylingAndJSXAttrs(code: string): string {
  return stripCommentsAndWhitespace(code)
    .replace(/className=(["'{`])[\s\S]*?\1/g, '') // strip className props
    .replace(/style=\{[^}]*\}/g, '')               // strip inline styles
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculates string similarity between two slugs or names (Dice coefficient).
 */
export function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().replace(/[^a-z0-9]/g, '');
  const s2 = str2.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (s1 === s2) return 1.0;
  if (s1.length < 2 || s2.length < 2) return 0.0;

  const getBigrams = (s: string) => {
    const bigrams = new Set<string>();
    for (let i = 0; i < s.length - 1; i++) {
      bigrams.add(s.slice(i, i + 2));
    }
    return bigrams;
  };

  const b1 = getBigrams(s1);
  const b2 = getBigrams(s2);
  let intersection = 0;
  for (const bg of b1) {
    if (b2.has(bg)) intersection++;
  }
  return (2.0 * intersection) / (b1.size + b2.size);
}

/**
 * Extracts normalized mathematical assignment and return formulas from source code.
 */
export function extractMathFormulas(code: string): string[] {
  const formulas: string[] = [];
  const lines = code.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (
      /(const|let|var)\s+[a-zA-Z0-9_$]+\s*=\s*[^;]*(\bMath\.[a-z]+|[-+*\/%])[^;]*;/.test(trimmed) ||
      /^[a-zA-Z0-9_$.]+\s*[-+*\/%]=\s*[^;]+;/.test(trimmed) ||
      /^return\s+[^;]*(\bMath\.[a-z]+|[-+*\/%])[^;]*;/.test(trimmed)
    ) {
      const norm = trimmed.replace(/\s+/g, ' ').replace(/[()]/g, '');
      formulas.push(norm);
    }
  }
  return formulas;
}

/**
 * Classifies the semantic significance of changes between two source strings.
 * Distinguishes formatting/cosmetic changes from critical formula/calculation mutations.
 */
export function classifySourceDiff(
  filePath: string,
  oldSource: string,
  newSource: string,
  entityKind: EntityKind = 'tool',
  contentType: ContentType = 'calculator',
  role: 'primary_component' | 'secondary_utility' | 'template_dependency' = 'primary_component'
): SourceDiffAnalysis {
  const oldNorm = stripCommentsAndWhitespace(oldSource);
  const newNorm = stripCommentsAndWhitespace(newSource);

  // Default clean state
  const analysis: SourceDiffAnalysis = {
    filePath,
    role,
    classification: 'non_impacting',
    reasons: [],
    affectedSections: [],
    requiresHumanReview: false,
    recommendedAction: 'no_action',
    details: {
      formattingOnly: false,
      stylingOnly: false,
      inputsChanged: false,
      formulasChanged: false,
      validationChanged: false,
      gameplayChanged: false,
      linesChanged: { added: 0, removed: 0 },
    },
  };

  // 1. Identical Check
  if (oldSource === newSource) {
    analysis.classification = 'non_impacting';
    analysis.recommendedAction = 'no_action';
    analysis.reasons.push('File content is strictly identical byte-for-byte.');
    return analysis;
  }

  // Count changed lines roughly
  const oldLines = oldSource.split('\n');
  const newLines = newSource.split('\n');
  analysis.details.linesChanged = {
    added: Math.max(0, newLines.length - oldLines.length),
    removed: Math.max(0, oldLines.length - newLines.length),
  };

  // 2. Whitespace / Formatting / Comments only
  if (oldNorm === newNorm) {
    analysis.details.formattingOnly = true;
    analysis.classification = 'non_impacting';
    analysis.reasons.push(
      'Changes are limited strictly to formatting, indentation, whitespace, or comments with zero logic effect.'
    );
    analysis.recommendedAction = 'update_fingerprint_only';
    analysis.requiresHumanReview = false;
    return analysis;
  }

  // 3. Presentation / Tailwind Styling only
  const oldNoStyle = stripStylingAndJSXAttrs(oldSource);
  const newNoStyle = stripStylingAndJSXAttrs(newSource);
  if (oldNoStyle === newNoStyle) {
    analysis.details.stylingOnly = true;
    analysis.classification = 'minor';
    analysis.reasons.push(
      'Presentation or Tailwind CSS styling change with zero effect on inputs, outputs, or calculations.'
    );
    analysis.recommendedAction = 'update_fingerprint_only';
    analysis.requiresHumanReview = false;
    return analysis;
  }

  // 4. Critical Logic: Formula, Calculation Engine, or Core Gameplay Scoring
  const isUtility =
    filePath.includes('/utils/calculators/') ||
    filePath.includes('/utils/science/') ||
    role === 'secondary_utility';

  const gameMechanicKeywords = [
    'score',
    'penalty',
    'streak',
    'timeLeft',
    'timerRef',
    'isCongruent',
    'difficulty',
    'generateTrial',
    'accuracy',
    'reactionTime',
  ];

  let hasFormulaMutation = false;
  let hasGameplayMutation = false;
  let hasInputMutation = false;
  let hasValidationMutation = false;

  // Utility file changes are inherently critical calculation logic
  if (isUtility) {
    hasFormulaMutation = true;
  } else {
    // Check extracted mathematical formulas
    const oldFormulas = extractMathFormulas(oldSource);
    const newFormulas = extractMathFormulas(newSource);
    if (oldFormulas.join(';') !== newFormulas.join(';')) {
      hasFormulaMutation = true;
    }

    // Check game mechanics / scoring
    if (entityKind === 'game') {
      for (const kw of gameMechanicKeywords) {
        const oldOcc = (oldSource.match(new RegExp(`\\b${kw}\\b`, 'g')) || []).length;
        const newOcc = (newSource.match(new RegExp(`\\b${kw}\\b`, 'g')) || []).length;
        if (oldOcc !== newOcc) {
          hasGameplayMutation = true;
          break;
        }
      }
    }

    // Check input state hooks and form elements
    const inputStateRegex = /useState\s*\(\s*([^)]+)\s*\)/g;
    const oldStates = (oldSource.match(inputStateRegex) || []).length;
    const newStates = (newSource.match(inputStateRegex) || []).length;
    if (oldStates !== newStates) {
      hasInputMutation = true;
    }

    const inputTagRegex = /<(input|select|textarea)\b/g;
    const oldTags = (oldSource.match(inputTagRegex) || []).length;
    const newTags = (newSource.match(inputTagRegex) || []).length;
    if (oldTags !== newTags) {
      hasInputMutation = true;
    }

    // Check validation constraints
    const validationRegex = /(min|max|step|pattern|required)=/g;
    const oldVal = (oldSource.match(validationRegex) || []).length;
    const newVal = (newSource.match(validationRegex) || []).length;
    if (oldVal !== newVal) {
      hasValidationMutation = true;
    }
  }

  analysis.details.formulasChanged = hasFormulaMutation;
  analysis.details.gameplayChanged = hasGameplayMutation;
  analysis.details.inputsChanged = hasInputMutation;
  analysis.details.validationChanged = hasValidationMutation;

  // ---------------------------------------------------------------------------
  // CLASSIFICATION HIERARCHY
  // ---------------------------------------------------------------------------
  if (hasFormulaMutation || hasGameplayMutation) {
    analysis.classification = 'critical';
    analysis.requiresHumanReview = true;
    analysis.recommendedAction = 'regenerate_content';

    if (hasFormulaMutation) {
      analysis.reasons.push(
        isUtility
          ? 'Underlying calculation engine utility file was modified.'
          : 'Mathematical calculation logic or formula expressions were modified.'
      );
      if (entityKind === 'tool') {
        analysis.affectedSections = [
          'howItWorks.formula',
          'howItWorks.explanation',
          'workedExample.stepsExplanation',
          'workedExample.finalOutput',
          'interpretResults',
        ];
      }
    }

    if (hasGameplayMutation) {
      analysis.reasons.push(
        'Core gameplay trial mechanics, scoring rules, or timing loops were modified.'
      );
      analysis.affectedSections = [
        'scoringMethodology',
        'mechanics',
        'difficultyProgression',
        'gameplayTips',
      ];
    }
  } else if (hasInputMutation || hasValidationMutation) {
    analysis.classification = 'material';
    analysis.requiresHumanReview = false;
    analysis.recommendedAction = 'review_and_regenerate';

    if (hasInputMutation) {
      analysis.reasons.push(
        'Input fields, configuration parameters, or operational modes were added or changed.'
      );
    }
    if (hasValidationMutation) {
      analysis.reasons.push('Input validation bounds, steps, or constraints were updated.');
    }

    if (entityKind === 'tool') {
      analysis.affectedSections = [
        'howToUse.steps',
        'howItWorks.variables',
        'keyFeatures',
        'faqs',
      ];
    } else {
      analysis.affectedSections = ['controls', 'mechanics', 'faqs'];
    }
  } else {
    // Minor UI label or structural update
    analysis.classification = 'minor';
    analysis.requiresHumanReview = false;
    analysis.recommendedAction = 'update_fingerprint_only';
    analysis.reasons.push(
      'Minor UI text, label, or layout adjustments without structural parameter or formula changes.'
    );
    analysis.affectedSections = ['keyFeatures'];
  }

  return analysis;
}

// ---------------------------------------------------------------------------
// CATALOG CHANGE DETECTION
// ---------------------------------------------------------------------------

/**
 * Infers an entity's content type from its metadata when registering a new entity.
 */
function inferContentType(
  id: string,
  name: string,
  category: string,
  entityKind: EntityKind
): ContentType {
  if (entityKind === 'game') return 'cognitive_game';

  const lower = `${id} ${name} ${category}`.toLowerCase();
  if (
    lower.includes('generator') ||
    lower.includes('template') ||
    lower.includes('invoice') ||
    lower.includes('receipt') ||
    lower.includes('slip') ||
    lower.includes('bill-of-sale')
  ) {
    return 'generator';
  }
  if (
    lower.includes('validator') ||
    lower.includes('formatter') ||
    lower.includes('encoder') ||
    lower.includes('decoder') ||
    lower.includes('regex') ||
    lower.includes('json') ||
    lower.includes('sql') ||
    lower.includes('html') ||
    category === 'developer'
  ) {
    return 'developer_utility';
  }
  return 'calculator';
}

/**
 * Audits the live catalogs (tools & games) against the authoritative registry and on-disk records.
 * Identifies: newly added tools/games, removed entities, renames, and classification drifts.
 */
export function auditCatalogChanges(options?: {
  baseDir?: string;
  catalogs?: {
    tools?: ToolMetadata[];
    games?: MindGameMeta[];
  };
}): CatalogChangeReport {
  const baseDir = options?.baseDir || process.cwd();
  const tools = options?.catalogs?.tools || TOOLS_CATALOG;
  const games = options?.catalogs?.games || MIND_GAMES_CATALOG;
  const registry = getAllEntityRegistrations();

  const liveEntityMap = new Map<
    string,
    { id: string; name: string; kind: EntityKind; category: string }
  >();
  for (const t of tools) {
    liveEntityMap.set(t.id, {
      id: t.id,
      name: t.name,
      kind: 'tool',
      category: t.category,
    });
  }
  for (const g of games) {
    liveEntityMap.set(g.id, {
      id: g.id,
      name: g.title,
      kind: 'game',
      category: g.category,
    });
  }

  const registryMap = new Map(registry.map((r) => [r.id, r]));

  // Discover all on-disk content records
  const onDiskRecordKeys: string[] = [];
  const contentDir = path.join(baseDir, 'content');
  if (fs.existsSync(contentDir)) {
    const scanDir = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          scanDir(full);
        } else if (entry.isFile() && entry.name.endsWith('.json') && !entry.name.startsWith('.')) {
          const rel = path.relative(baseDir, full);
          onDiskRecordKeys.push(rel);
        }
      }
    };
    scanDir(contentDir);
  }

  // 1. Detect Newly Added Entities (Present in catalog, not in registry)
  const newEntities: DetectedNewEntity[] = [];
  for (const [id, live] of liveEntityMap.entries()) {
    if (!registryMap.has(id)) {
      const inferredType = inferContentType(id, live.name, live.category, live.kind);
      newEntities.push({
        id,
        name: live.name,
        entityKind: live.kind,
        inferredContentType: inferredType,
        category: live.category,
        status: 'awaiting_initial_generation',
        action: 'register_and_generate',
      });
    }
  }

  // 2. Detect Removed Entities (Present in registry, missing from live catalog)
  const removedEntities: DetectedRemovedEntity[] = [];
  for (const [id, reg] of registryMap.entries()) {
    if (!liveEntityMap.has(id)) {
      const hasRecord = fs.existsSync(path.join(baseDir, reg.recordKey));
      removedEntities.push({
        id,
        name: reg.name,
        entityKind: reg.entityKind,
        recordKey: reg.recordKey,
        hasOnDiskRecord: hasRecord,
        action: 'preserve_content_do_not_delete',
      });
    }
  }

  // 3. Detect Renamed Entities or Changed IDs
  const renamedEntities: DetectedRenamedEntity[] = [];
  for (const removed of removedEntities) {
    for (const added of newEntities) {
      if (removed.entityKind !== added.entityKind) continue;

      const sim = calculateSimilarity(removed.id, added.id);
      if (sim >= 0.6) {
        renamedEntities.push({
          oldId: removed.id,
          newId: added.id,
          entityKind: removed.entityKind,
          reason: 'slug_similarity',
          confidence: Number(sim.toFixed(2)),
          onDiskRecordKey: removed.recordKey,
          action: 'migrate_record_key_with_review',
        });
      }
    }
  }

  // 4. Detect Classification Drifts (Category/Pillar mismatches)
  const classificationDrifts: DetectedClassificationDrift[] = [];
  for (const [id, live] of liveEntityMap.entries()) {
    const reg = registryMap.get(id);
    if (reg) {
      const matchesCategory =
        reg.category === live.category ||
        (live.kind === 'game' && reg.subcategory === live.category);
      if (!matchesCategory) {
        classificationDrifts.push({
          id,
          field: 'category',
          catalogValue: live.category,
          registryValue: reg.category,
        });
      }
    }
  }

  // 5. Detect Orphaned On-Disk Content Records (Record on disk with no active catalog entry)
  const orphanedRecords: OrphanedRecordDetail[] = [];
  for (const recordKey of onDiskRecordKeys) {
    const record = readContentRecord(recordKey, baseDir);
    if (record) {
      const entityId = record.content.id;
      if (!liveEntityMap.has(entityId)) {
        orphanedRecords.push({
          recordKey,
          entityId,
          entityKind: record.content.entityKind,
          contentType: record.content.contentType,
          generatedAt: record.provenance?.generatedAt,
          action: 'preserve_record',
        });
      }
    }
  }

  return {
    timestamp: new Date().toISOString(),
    catalogsCount: {
      tools: tools.length,
      games: games.length,
      total: tools.length + games.length,
    },
    registryCount: registry.length,
    onDiskRecordsCount: onDiskRecordKeys.length,
    newEntities,
    removedEntities,
    renamedEntities,
    classificationDrifts,
    orphanedRecords,
  };
}

// ---------------------------------------------------------------------------
// SOURCE DRIFT INSPECTION WITH CLASSIFICATION
// ---------------------------------------------------------------------------

/**
 * Attempts to retrieve committed file content from Git HEAD for comparative diffing.
 */
function getCommittedFileContent(filePath: string): string | null {
  try {
    return execSync(`git show HEAD:${filePath}`, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
}

/**
 * Enhanced change inspection for a single entity.
 * Evaluates source file hashes, performs AST/semantic diff analysis, classifies change significance,
 * and identifies specific affected educational content sections.
 */
export function inspectComprehensiveChange(
  entityId: string,
  options?: { baseDir?: string }
): ComprehensiveChangeReport {
  const baseDir = options?.baseDir || process.cwd();
  const registration = getEntityRegistration(entityId);

  if (!registration) {
    throw new Error(`Entity '${entityId}' not found in registry.`);
  }

  const storedRecord = readContentRecord(registration.recordKey, baseDir);
  if (!storedRecord) {
    return {
      entityId,
      entityKind: registration.entityKind,
      contentType: registration.contentType,
      recordKey: registration.recordKey,
      hasRecord: false,
      isDrifted: false,
      status: 'no_record',
      overallClassification: 'non_impacting',
      overallRecommendedAction: 'no_action',
      requiresHumanReview: false,
      affectedSections: [],
      fileAnalyses: [],
      summary: `No content record exists yet on disk for '${entityId}'. Awaiting initial generation.`,
    };
  }

  // Collect current source code and fingerprinting
  const currentContext = collectGroundingContext(entityId);
  const storedSources = storedRecord.provenance.sourceFingerprints || [];
  const currentSources = currentContext.sources || [];

  const storedMap = new Map<string, SourceInventoryItem>(
    storedSources.map((s) => [s.filePath, s])
  );
  const currentMap = new Map<string, SourceInventoryItem>(
    currentSources.map((c) => [c.filePath, c])
  );

  const fileAnalyses: SourceDiffAnalysis[] = [];
  const affectedSectionsSet = new Set<string>();
  let highestClassification: ChangeClassification = 'non_impacting';
  let requiresReview = false;

  const classificationRank: Record<ChangeClassification, number> = {
    non_impacting: 0,
    minor: 1,
    material: 2,
    critical: 3,
  };

  for (const stored of storedSources) {
    const current = currentMap.get(stored.filePath);
    const role = stored.role || current?.role || 'primary_component';

    if (!current) {
      // File missing
      fileAnalyses.push({
        filePath: stored.filePath,
        role,
        classification: 'critical',
        reasons: ['Recorded source dependency file is missing or unlinked from codebase.'],
        affectedSections: ['keyFeatures', 'howItWorks'],
        requiresHumanReview: true,
        recommendedAction: 'regenerate_content',
        details: {
          formattingOnly: false,
          stylingOnly: false,
          inputsChanged: false,
          formulasChanged: false,
          validationChanged: false,
          gameplayChanged: false,
          linesChanged: { added: 0, removed: stored.charCount },
        },
      });
      highestClassification = 'critical';
      requiresReview = true;
      continue;
    }

    if (stored.fingerprintSha256 === current.fingerprintSha256) {
      // Unchanged file
      fileAnalyses.push({
        filePath: stored.filePath,
        role,
        classification: 'non_impacting',
        reasons: ['File is identical to stored record SHA-256 fingerprint.'],
        affectedSections: [],
        requiresHumanReview: false,
        recommendedAction: 'no_action',
        details: {
          formattingOnly: false,
          stylingOnly: false,
          inputsChanged: false,
          formulasChanged: false,
          validationChanged: false,
          gameplayChanged: false,
          linesChanged: { added: 0, removed: 0 },
        },
      });
      continue;
    }

    // Hash changed: perform semantic diff
    const absPath = path.isAbsolute(stored.filePath)
      ? stored.filePath
      : path.join(baseDir, stored.filePath);
    const currentText = fs.existsSync(absPath) ? fs.readFileSync(absPath, 'utf8') : '';
    const committedText = getCommittedFileContent(stored.filePath);
    const baselineText = committedText || '';

    const diffAnalysis = classifySourceDiff(
      stored.filePath,
      baselineText,
      currentText,
      registration.entityKind,
      registration.contentType,
      role
    );

    fileAnalyses.push(diffAnalysis);

    if (classificationRank[diffAnalysis.classification] > classificationRank[highestClassification]) {
      highestClassification = diffAnalysis.classification;
    }
    if (diffAnalysis.requiresHumanReview) {
      requiresReview = true;
    }
    diffAnalysis.affectedSections.forEach((s) => affectedSectionsSet.add(s));
  }

  // Check for newly added source files
  for (const current of currentSources) {
    if (!storedMap.has(current.filePath)) {
      fileAnalyses.push({
        filePath: current.filePath,
        role: current.role || 'secondary_utility',
        classification: 'material',
        reasons: ['New source file linked to this entity since last content generation.'],
        affectedSections: ['keyFeatures'],
        requiresHumanReview: false,
        recommendedAction: 'review_and_regenerate',
        details: {
          formattingOnly: false,
          stylingOnly: false,
          inputsChanged: false,
          formulasChanged: false,
          validationChanged: false,
          gameplayChanged: false,
          linesChanged: { added: current.charCount, removed: 0 },
        },
      });
      if (classificationRank['material'] > classificationRank[highestClassification]) {
        highestClassification = 'material';
      }
      affectedSectionsSet.add('keyFeatures');
    }
  }

  // Enrich file analyses with shared dependency information from dependency graph
  for (const diffAnalysis of fileAnalyses) {
    try {
      const impact = findDependentEntities(diffAnalysis.filePath, { baseDir });
      if (impact.isShared) {
        diffAnalysis.isSharedDependency = true;
        diffAnalysis.dependentEntitiesCount = impact.dependentCount;
        diffAnalysis.sharedWithEntities = impact.dependentEntities
          .map((e) => e.entityId)
          .filter((id) => id !== entityId);
        diffAnalysis.dependencyCategory = impact.category;

        if (diffAnalysis.classification !== 'non_impacting') {
          diffAnalysis.reasons.push(
            `Shared dependency '${path.basename(diffAnalysis.filePath)}' affects ${impact.dependentCount} entities.`
          );
        }
      }
    } catch {
      // Ignore if unresolvable
    }
  }

  const isDrifted = highestClassification !== 'non_impacting';
  let overallRecommendedAction: RecommendedAction = 'no_action';
  if (highestClassification === 'critical') {
    overallRecommendedAction = 'regenerate_content';
  } else if (highestClassification === 'material') {
    overallRecommendedAction = 'review_and_regenerate';
  } else if (highestClassification === 'minor') {
    overallRecommendedAction = 'update_fingerprint_only';
  }

  const affectedSections = Array.from(affectedSectionsSet);
  let summary = '';
  if (!isDrifted) {
    summary = `Content record is 100% up-to-date with product source code (${fileAnalyses.length} file(s) identical).`;
  } else {
    summary = `Implementation drift detected [${highestClassification.toUpperCase()}]. Action: ${overallRecommendedAction}. Affected sections: ${
      affectedSections.length > 0 ? affectedSections.join(', ') : 'None (styling/cosmetic only)'
    }.`;
  }

  return {
    entityId,
    entityKind: registration.entityKind,
    contentType: registration.contentType,
    recordKey: registration.recordKey,
    hasRecord: true,
    isDrifted,
    status: isDrifted ? 'drift_detected' : 'up_to_date',
    overallClassification: highestClassification,
    overallRecommendedAction,
    requiresHumanReview: requiresReview,
    affectedSections,
    fileAnalyses,
    summary,
  };
}

/**
 * System-wide comprehensive change audit covering both catalog updates and implementation source drift.
 */
export function auditSystemChanges(options?: {
  baseDir?: string;
  catalogs?: {
    tools?: ToolMetadata[];
    games?: MindGameMeta[];
  };
}): SystemChangeAudit {
  const catalogReport = auditCatalogChanges(options);
  const allRegistrations = getAllEntityRegistrations();

  let upToDate = 0;
  let critical = 0;
  let material = 0;
  let minor = 0;
  let nonImpacting = 0;
  let noRecord = 0;
  const driftedEntities: SystemChangeAudit['implementationDrift']['driftedEntities'] = [];

  for (const reg of allRegistrations) {
    const report = inspectComprehensiveChange(reg.id, { baseDir: options?.baseDir });
    if (!report.hasRecord) {
      noRecord++;
    } else if (!report.isDrifted) {
      upToDate++;
    } else {
      switch (report.overallClassification) {
        case 'critical':
          critical++;
          break;
        case 'material':
          material++;
          break;
        case 'minor':
          minor++;
          break;
        case 'non_impacting':
          nonImpacting++;
          break;
      }
      driftedEntities.push({
        entityId: reg.id,
        classification: report.overallClassification,
        affectedSections: report.affectedSections,
        action: report.overallRecommendedAction,
        requiresHumanReview: report.requiresHumanReview,
      });
    }
  }

  const sharedDepImpactMap = new Map<
    string,
    {
      filePath: string;
      category: DependencyCategory;
      dependentCount: number;
      dependentEntityIds: string[];
    }
  >();

  for (const drifted of driftedEntities) {
    const comp = inspectComprehensiveChange(drifted.entityId, { baseDir: options?.baseDir });
    for (const f of comp.fileAnalyses) {
      if (f.isSharedDependency && f.classification !== 'non_impacting') {
        if (!sharedDepImpactMap.has(f.filePath)) {
          sharedDepImpactMap.set(f.filePath, {
            filePath: f.filePath,
            category: f.dependencyCategory || categorizeDependency(f.filePath),
            dependentCount:
              f.dependentEntitiesCount ||
              (f.sharedWithEntities?.length ? f.sharedWithEntities.length + 1 : 1),
            dependentEntityIds: f.sharedWithEntities
              ? [drifted.entityId, ...f.sharedWithEntities]
              : [drifted.entityId],
          });
        }
      }
    }
  }

  const summary = `CIS Change Audit: ${allRegistrations.length} total entities (${upToDate} up-to-date, ${critical} critical, ${material} material, ${minor} minor, ${noRecord} pending). Catalog: ${catalogReport.newEntities.length} new, ${catalogReport.removedEntities.length} removed, ${catalogReport.renamedEntities.length} renames, ${catalogReport.orphanedRecords.length} orphaned records.`;

  return {
    timestamp: new Date().toISOString(),
    catalogChanges: catalogReport,
    implementationDrift: {
      totalChecked: allRegistrations.length,
      upToDate,
      critical,
      material,
      minor,
      nonImpacting,
      noRecord,
      driftedEntities,
      sharedDependenciesImpact: Array.from(sharedDepImpactMap.values()),
    },
    summary,
  };
}

// ---------------------------------------------------------------------------
// BACKWARD-COMPATIBLE API EXPORTS
// ---------------------------------------------------------------------------

/**
 * Backward compatibility: inspectSourceDrift delegating to enhanced inspection.
 */
export function inspectSourceDrift(
  entityId: string,
  options?: { baseDir?: string }
): SourceDriftReport {
  const comp = inspectComprehensiveChange(entityId, options);
  const unchangedFiles: string[] = [];
  const modifiedFiles: string[] = [];
  const addedFiles: string[] = [];
  const missingFiles: string[] = [];
  const removedDependencies: string[] = [];

  const fileDrifts: FileDriftDetail[] = comp.fileAnalyses.map((f) => {
    let status: FileDriftStatus = 'unchanged';
    if (f.reasons.some((r) => r.includes('missing'))) {
      status = 'missing';
      missingFiles.push(f.filePath);
    } else if (f.reasons.some((r) => r.includes('New source file'))) {
      status = 'added';
      addedFiles.push(f.filePath);
    } else if (f.classification !== 'non_impacting') {
      status = 'modified';
      modifiedFiles.push(f.filePath);
    } else {
      unchangedFiles.push(f.filePath);
    }

    return {
      filePath: f.filePath,
      role: f.role,
      status,
    };
  });

  return {
    entityId: comp.entityId,
    entityKind: comp.entityKind,
    contentType: comp.contentType,
    recordKey: comp.recordKey,
    hasRecord: comp.hasRecord,
    isDrifted: comp.isDrifted,
    status: comp.status,
    details: {
      unchangedFiles,
      modifiedFiles,
      addedFiles,
      missingFiles,
      removedDependencies,
      fileDrifts,
    },
    summary: comp.summary,
  };
}

/**
 * Backward compatibility: auditLibraryDrift delegating to auditSystemChanges.
 */
export function auditLibraryDrift(options?: {
  baseDir?: string;
  filterKind?: EntityKind;
  filterType?: ContentType;
}): LibraryDriftSummary {
  const audit = auditSystemChanges({ baseDir: options?.baseDir });
  return {
    totalChecked: audit.implementationDrift.totalChecked,
    withRecord:
      audit.implementationDrift.upToDate +
      audit.implementationDrift.critical +
      audit.implementationDrift.material +
      audit.implementationDrift.minor +
      audit.implementationDrift.nonImpacting,
    withoutRecord: audit.implementationDrift.noRecord,
    upToDate: audit.implementationDrift.upToDate,
    drifted:
      audit.implementationDrift.critical +
      audit.implementationDrift.material +
      audit.implementationDrift.minor,
    driftedEntities: audit.implementationDrift.driftedEntities.map((d) => ({
      entityId: d.entityId,
      modified: [],
      added: [],
      missing: [],
    })),
  };
}

/**
 * Convenience export: inspects the dependency impact of any given file across QuickForma.
 */
export function inspectFileImpact(
  filePath: string,
  options?: { baseDir?: string }
): FileImpactReport {
  return findDependentEntities(filePath, options);
}
