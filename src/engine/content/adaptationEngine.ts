import fs from 'node:fs';
import path from 'node:path';
import {
  getEntityRegistration,
  getAllEntityRegistrations,
} from '../../data/content/entityRegistry.ts';
import {
  inspectComprehensiveChange,
  ComprehensiveChangeReport,
  ChangeClassification,
  RecommendedAction,
} from './changeDetector.ts';
import { collectGroundingContext, GroundingContext } from './contextCollector.ts';
import {
  readContentRecord,
  writeContentRecord,
  StoredContentRecord,
  RecordProvenance,
  SectionAdaptationEvidence,
  AdaptationHistoryEntry,
  WriteRecordResult,
} from './recordWriter.ts';
import { EntityContent } from '../../types/content/index.ts';
import { validateEntityContent } from '../../types/content/validator.ts';
import { ContentType, EntityKind } from '../../types/content/base.ts';
import { ANTIGRAVITY_AGENT_MODEL } from './agentBridge.ts';

// ---------------------------------------------------------------------------
// TYPES & INTERFACES (Prompt 8 Specification)
// ---------------------------------------------------------------------------

export type AdaptationState =
  | 'up_to_date'
  | 'adaptation_required'
  | 'review_required'
  | 'fingerprint_update_only'
  | 'no_record';

export interface AffectedSectionDetail {
  sectionPath: string;
  status: 'requires_adaptation' | 'requires_review' | 'preserved';
  changedFile: string;
  category: string;
  reason: string;
  currentContentSnippet?: any;
  suggestedEvidenceSnippet?: string;
}

export interface PreparedAdaptationTask {
  entityId: string;
  entityName: string;
  entityKind: EntityKind;
  contentType: ContentType;
  recordKey: string;
  adaptationState: AdaptationState;
  overallClassification: ChangeClassification;
  overallRecommendedAction: RecommendedAction;
  requiresHumanReview: boolean;
  affectedSections: AffectedSectionDetail[];
  preservedSections: string[];
  reviewRequiredSections: string[];
  sourceContext: GroundingContext;
  existingContent: EntityContent;
  existingProvenance: RecordProvenance;
  brief: {
    systemInstructions: string;
    userPrompt: string;
  };
}

export interface AdaptationResult {
  success: boolean;
  entityId: string;
  recordKey: string;
  filePath: string;
  adaptationState: AdaptationState;
  adaptedSections: string[];
  preservedSections: string[];
  provenance: RecordProvenance;
  summary: string;
}

export interface AdaptationAuditReport {
  timestamp: string;
  totalEntities: number;
  upToDateCount: number;
  adaptationRequiredCount: number;
  reviewRequiredCount: number;
  fingerprintUpdateOnlyCount: number;
  noRecordCount: number;
  entitiesRequiringAdaptation: Array<{
    entityId: string;
    entityKind: EntityKind;
    contentType: ContentType;
    classification: ChangeClassification;
    affectedSections: string[];
    action: RecommendedAction;
    requiresHumanReview: boolean;
  }>;
  summary: string;
}

// ---------------------------------------------------------------------------
// STANDARD SECTION DEFINITIONS BY CONTENT VARIANT
// ---------------------------------------------------------------------------

const VARIANT_TOP_LEVEL_SECTIONS: Record<ContentType, string[]> = {
  calculator: [
    'summaryDirectAnswer',
    'seo',
    'atAGlance',
    'overview',
    'keyFeatures',
    'howToUse',
    'purposeAndUseCases',
    'calculationMethodology',
    'formula',
    'workedExample',
    'interpretResults',
    'assumptionsAndLimitations',
    'commonMistakes',
    'faqs',
  ],
  generator: [
    'summaryDirectAnswer',
    'seo',
    'atAGlance',
    'overview',
    'keyFeatures',
    'howToUse',
    'workedExample',
    'documentStructure',
    'fieldDefinitions',
    'bestPractices',
    'legalDisclaimer',
    'faqs',
  ],
  developer_utility: [
    'summaryDirectAnswer',
    'seo',
    'atAGlance',
    'overview',
    'keyFeatures',
    'howToUse',
    'workedExample',
    'inputSpecifications',
    'outputFormat',
    'browserExecutionNotice',
    'edgeCases',
    'faqs',
  ],
  cognitive_game: [
    'summaryDirectAnswer',
    'seo',
    'atAGlance',
    'overview',
    'keyFeatures',
    'mechanics',
    'scoringMethodology',
    'controls',
    'difficultyProgression',
    'sessionStructure',
    'gameplayTips',
    'benchmarkTiers',
    'cognitiveFaculties',
    'scientificBackground',
    'faqs',
  ],
};

function normalizeSectionKey(keyOrPath: string): string {
  if (keyOrPath === 'howItWorks.formula' || keyOrPath === 'howItWorks') return 'formula';
  if (keyOrPath === 'howItWorks.explanation') return 'calculationMethodology';
  if (keyOrPath === 'howItWorks.variables') return 'formula';
  if (keyOrPath.startsWith('workedExample')) return 'workedExample';
  if (keyOrPath.startsWith('howToUse')) return 'howToUse';
  if (keyOrPath === 'faqAccordion' || keyOrPath === 'faqs') return 'faqs';
  return keyOrPath.split('.')[0];
}

// ---------------------------------------------------------------------------
// SECTION MERGING & PRESERVATION ENGINE
// ---------------------------------------------------------------------------

/**
 * Merges updated fields into an existing content record while mechanically protecting
 * all unaffected and frozen editorial sections from alteration or hallucination.
 */
export function mergeAdaptedSections(
  existing: EntityContent,
  updates: Partial<EntityContent>,
  allowedSectionPaths: string[]
): EntityContent {
  // Deep clone existing record to establish immutable baseline
  const merged = JSON.parse(JSON.stringify(existing)) as EntityContent;

  const normalizedAllowed = new Set<string>();
  allowedSectionPaths.forEach((p) => {
    normalizedAllowed.add(normalizeSectionKey(p));
    normalizedAllowed.add(p);
  });

  // Base identity fields are NEVER allowed to be mutated by adaptation
  const immutableIdentityFields = new Set([
    'id',
    'name',
    'entityKind',
    'contentType',
    'schemaVersion',
    'generationStatus',
    'generationId',
    'recordKey',
    'category',
    'subcategory',
    'pillar',
  ]);

  for (const [key, val] of Object.entries(updates)) {
    if (immutableIdentityFields.has(key)) {
      continue; // Skip immutable identity fields
    }

    const normKey = normalizeSectionKey(key);
    if (!normalizedAllowed.has(key) && !normalizedAllowed.has(normKey)) {
      continue; // Skip fields that are not in the approved affected sections list
    }

    // Check for nested sub-field updates (e.g. formula.equationText)
    const hasNestedConstraint = allowedSectionPaths.some(
      (p) => p.startsWith(`${key}.`) || p.startsWith(`${normKey}.`)
    );

    if (hasNestedConstraint && typeof val === 'object' && val !== null && !Array.isArray(val)) {
      // Sub-field level merge (e.g. formula)
      if (!(merged as any)[normKey]) {
        (merged as any)[normKey] = {};
      }
      for (const [subKey, subVal] of Object.entries(val)) {
        const fullPath = `${key}.${subKey}`;
        const normFullPath = `${normKey}.${subKey}`;
        if (
          allowedSectionPaths.includes(fullPath) ||
          allowedSectionPaths.includes(normFullPath)
        ) {
          (merged as any)[normKey][subKey] = subVal;
        }
      }
    } else {
      // Top-level property replacement (e.g. workedExample, keyFeatures, mechanics)
      (merged as any)[normKey] = val;
    }
  }

  return merged;
}

// ---------------------------------------------------------------------------
// ADAPTATION TASK PREPARATION
// ---------------------------------------------------------------------------

/**
 * Analyzes an entity's current implementation drift and prepares a focused,
 * evidence-grounded adaptation task for the active Antigravity Gemini agent.
 */
export function inspectEntityAdaptation(
  entityId: string,
  options?: { baseDir?: string }
): PreparedAdaptationTask {
  const baseDir = options?.baseDir || process.cwd();
  const registration = getEntityRegistration(entityId);
  if (!registration) {
    throw new Error(`Entity '${entityId}' not found in authoritative ENTITY_REGISTRY.`);
  }

  const storedRecord = readContentRecord(registration.recordKey, baseDir);
  if (!storedRecord) {
    throw new Error(
      `Cannot adapt '${entityId}': No content record exists on disk at '${registration.recordKey}'. Perform initial generation first.`
    );
  }

  const comp = inspectComprehensiveChange(entityId, { baseDir });
  const sourceContext = collectGroundingContext(entityId);

  // Determine adaptation state
  let adaptationState: AdaptationState = 'up_to_date';
  if (!comp.isDrifted) {
    adaptationState = 'up_to_date';
  } else if (comp.overallClassification === 'minor') {
    adaptationState = 'fingerprint_update_only';
  } else if (comp.requiresHumanReview) {
    adaptationState = 'review_required';
  } else {
    adaptationState = 'adaptation_required';
  }

  // Identify affected section details
  const affectedSectionDetails: AffectedSectionDetail[] = [];
  const affectedPathsSet = new Set<string>();

  for (const fa of comp.fileAnalyses) {
    if (fa.classification === 'non_impacting') continue;

    for (const sectionPath of fa.affectedSections) {
      affectedPathsSet.add(sectionPath);

      // Extract current content snippet for context
      const topKey = sectionPath.split('.')[0];
      const subKey = sectionPath.split('.')[1];
      let currentSnippet: any = (storedRecord.content as any)[topKey];
      if (subKey && currentSnippet && typeof currentSnippet === 'object') {
        currentSnippet = currentSnippet[subKey];
      }

      affectedSectionDetails.push({
        sectionPath,
        status: fa.requiresHumanReview ? 'requires_review' : 'requires_adaptation',
        changedFile: fa.filePath,
        category: fa.dependencyCategory || 'implementation_source',
        reason: fa.reasons.join('; '),
        currentContentSnippet: currentSnippet,
        suggestedEvidenceSnippet: fa.reasons.find((r) => r.includes('formula') || r.includes('input')),
      });
    }
  }

  // Derive preserved sections
  const standardSections = VARIANT_TOP_LEVEL_SECTIONS[registration.contentType] || [];
  const preservedSections = standardSections.filter((sec) => !affectedPathsSet.has(sec));
  const reviewRequiredSections = affectedSectionDetails
    .filter((d) => d.status === 'requires_review')
    .map((d) => d.sectionPath);

  // Build the agent brief
  const brief = prepareAdaptationBrief({
    entityId: registration.id,
    entityName: registration.name,
    entityKind: registration.entityKind,
    contentType: registration.contentType,
    recordKey: registration.recordKey,
    adaptationState,
    overallClassification: comp.overallClassification,
    overallRecommendedAction: comp.overallRecommendedAction,
    requiresHumanReview: comp.requiresHumanReview,
    affectedSections: affectedSectionDetails,
    preservedSections,
    reviewRequiredSections,
    sourceContext,
    existingContent: storedRecord.content,
    existingProvenance: storedRecord.provenance,
  });

  return {
    entityId: registration.id,
    entityName: registration.name,
    entityKind: registration.entityKind,
    contentType: registration.contentType,
    recordKey: registration.recordKey,
    adaptationState,
    overallClassification: comp.overallClassification,
    overallRecommendedAction: comp.overallRecommendedAction,
    requiresHumanReview: comp.requiresHumanReview,
    affectedSections: affectedSectionDetails,
    preservedSections,
    reviewRequiredSections,
    sourceContext,
    existingContent: storedRecord.content,
    existingProvenance: storedRecord.provenance,
    brief,
  };
}

/**
 * Builds the precise system instructions and prompt for the Antigravity Gemini coding agent.
 */
function prepareAdaptationBrief(task: {
  entityId: string;
  entityName: string;
  entityKind: EntityKind;
  contentType: ContentType;
  recordKey: string;
  adaptationState: AdaptationState;
  overallClassification: ChangeClassification;
  overallRecommendedAction: RecommendedAction;
  requiresHumanReview: boolean;
  affectedSections: AffectedSectionDetail[];
  preservedSections: string[];
  reviewRequiredSections: string[];
  sourceContext: GroundingContext;
  existingContent: EntityContent;
  existingProvenance: RecordProvenance;
}): { systemInstructions: string; userPrompt: string } {
  const affectedList = task.affectedSections
    .map(
      (d) =>
        `- Section: \`${d.sectionPath}\` (${d.status.toUpperCase()})
    Source File: \`${d.changedFile}\`
    Reason: ${d.reason}`
    )
    .join('\n');

  const preservedList = task.preservedSections.map((s) => `\`${s}\``).join(', ');

  const systemInstructions = `You are the QuickForma Content Intelligence System (CIS) Adaptation Agent.
You are performing a targeted, surgical adaptation of an existing verified content record.

STRICT ADAPTATION PRINCIPLES:
1. PRESERVE UNAFFECTED SECTIONS EXACTLY: The following sections are FROZEN and must remain 100% identical: ${preservedList}. Do NOT edit or rewrite them.
2. ADAPT ONLY AFFECTED SECTIONS: Update ONLY the specific sections identified below based on current source code implementation.
3. GROUND EVERY CHANGE IN SOURCE EVIDENCE: Mathematical formulas, step explanations, worked examples, inputs, and mechanics must reflect the exact current TypeScript source code.
4. ZERO FABRICATIONS: Never invent parameters, formulas, benchmark tiers, or limitations not found in the codebase.
5. SCHEMA INTEGRITY: Output a complete, valid JSON object matching the '${task.contentType}' schema variant (${task.existingContent.schemaVersion}).
6. FORMAT: Respond with raw JSON only. No markdown conversational prose.`;

  const userPrompt = `QUICKFORMA CIS ADAPTATION TASK: ${task.entityId} (${task.entityName})
================================================================
Entity Kind:     ${task.entityKind.toUpperCase()}
Content Variant: ${task.contentType}
Classification:  ${task.overallClassification.toUpperCase()}
Action:          ${task.overallRecommendedAction}
State:           ${task.adaptationState}

SECTIONS REQUIRING ADAPTATION:
${affectedList.length > 0 ? affectedList : 'None (Cosmetic changes only)'}

FROZEN SECTIONS (PRESERVE VERBATIM):
${preservedList}

CURRENT GROUNDING CONTEXT EXTRACTS:
- Inputs/State:   ${JSON.stringify(task.sourceContext.extractedInputs)}
- Outputs/State:  ${JSON.stringify(task.sourceContext.extractedOutputs)}
- Formulas/Rules: ${JSON.stringify(task.sourceContext.extractedFormulasOrRules)}
- Validations:    ${JSON.stringify(task.sourceContext.extractedValidationRules)}

INSTRUCTIONS:
Update the affected sections to synchronize with the current source code while preserving all frozen sections. Return the complete, schema-valid JSON record for '${task.entityId}'.`;

  return {
    systemInstructions,
    userPrompt,
  };
}

// ---------------------------------------------------------------------------
// ADAPTED CONTENT APPLICATION & SAVING
// ---------------------------------------------------------------------------

/**
 * Validates, merges, and writes an adapted content record to disk.
 * Mechanically protects unaffected sections, validates schema, and records adaptation provenance.
 */
export function applyAdaptedContent(
  entityId: string,
  adaptedPayload: Partial<EntityContent> | EntityContent,
  options?: {
    baseDir?: string;
    allowOverwrite?: boolean;
    isMock?: boolean;
    adaptationReason?: string;
    sectionEvidences?: SectionAdaptationEvidence[];
    forceAffectedSections?: string[];
  }
): AdaptationResult {
  const baseDir = options?.baseDir || process.cwd();
  const registration = getEntityRegistration(entityId);
  if (!registration) {
    throw new Error(`Entity '${entityId}' not found in authoritative ENTITY_REGISTRY.`);
  }

  const storedRecord = readContentRecord(registration.recordKey, baseDir);
  if (!storedRecord) {
    throw new Error(`Cannot apply adaptation: No record exists on disk for '${entityId}'.`);
  }

  // 1. Determine affected sections
  let affectedSectionPaths: string[] = [];
  if (options?.forceAffectedSections && options.forceAffectedSections.length > 0) {
    affectedSectionPaths = options.forceAffectedSections;
  } else {
    const comp = inspectComprehensiveChange(entityId, { baseDir });
    affectedSectionPaths = comp.affectedSections;
  }

  // If no affected sections were detected and none forced, allow manual section names from payload
  if (affectedSectionPaths.length === 0) {
    affectedSectionPaths = Object.keys(adaptedPayload).filter(
      (k) =>
        k !== 'id' &&
        k !== 'name' &&
        k !== 'entityKind' &&
        k !== 'contentType' &&
        k !== 'schemaVersion'
    );
  }

  // 2. Mechanically merge affected sections into baseline existing content
  const mergedContent = mergeAdaptedSections(
    storedRecord.content,
    adaptedPayload,
    affectedSectionPaths
  );

  // 3. Strict schema validation
  const validation = validateEntityContent(mergedContent);
  if (!validation.valid) {
    throw new Error(
      `Adaptation rejected for '${entityId}': Schema validation failed after merge:\n${validation.errors.join(
        '\n'
      )}`
    );
  }

  // 4. Collect fresh grounding sources and build adaptation history entry
  const sourceContext = collectGroundingContext(entityId);
  const isMock = !!options?.isMock;
  const model = isMock ? 'mock_agent' : ANTIGRAVITY_AGENT_MODEL;
  const provider = isMock ? 'mock_agent' : 'antigravity_agent';
  const now = new Date().toISOString();

  const standardSections = VARIANT_TOP_LEVEL_SECTIONS[registration.contentType] || [];
  const affectedTopLevel = new Set(affectedSectionPaths.map((p) => p.split('.')[0]));
  const preservedSections = standardSections.filter((s) => !affectedTopLevel.has(s));

  const historyEntry: AdaptationHistoryEntry = {
    adaptedAt: now,
    model,
    provider,
    overallReason:
      options?.adaptationReason ||
      `Adapted ${affectedSectionPaths.length} section(s) to synchronize with verified implementation changes.`,
    modifiedFiles: sourceContext.sources.map((s) => s.filePath),
    adaptedSections: affectedSectionPaths,
    preservedSections,
    sectionEvidences: options?.sectionEvidences || [],
  };

  // 5. Write atomically via recordWriter
  const writeResult = writeContentRecord(
    mergedContent,
    {
      model,
      provider,
      sources: sourceContext.sources,
      lastAdaptedAt: now,
      adaptationHistory: [historyEntry],
    },
    {
      baseDir,
      allowOverwrite: true,
    }
  );

  return {
    success: true,
    entityId,
    recordKey: registration.recordKey,
    filePath: writeResult.filePath,
    adaptationState: 'up_to_date',
    adaptedSections: affectedSectionPaths,
    preservedSections,
    provenance: writeResult.provenance,
    summary: `Successfully adapted '${entityId}': ${affectedSectionPaths.length} section(s) updated, ${preservedSections.length} section(s) preserved verbatim.`,
  };
}

/**
 * Updates the source fingerprints of an existing record without modifying any content.
 * Used when source changes are purely cosmetic or non-impacting (formatting, CSS styling).
 */
export function syncFingerprintOnly(
  entityId: string,
  options?: { baseDir?: string; allowOverwrite?: boolean }
): WriteRecordResult {
  const baseDir = options?.baseDir || process.cwd();
  const registration = getEntityRegistration(entityId);
  if (!registration) {
    throw new Error(`Entity '${entityId}' not found in authoritative ENTITY_REGISTRY.`);
  }

  const storedRecord = readContentRecord(registration.recordKey, baseDir);
  if (!storedRecord) {
    throw new Error(`Cannot sync fingerprint: No record exists on disk for '${entityId}'.`);
  }

  const sourceContext = collectGroundingContext(entityId);
  const now = new Date().toISOString();

  const historyEntry: AdaptationHistoryEntry = {
    adaptedAt: now,
    model: storedRecord.provenance.model,
    provider: storedRecord.provenance.provider,
    overallReason: 'Source fingerprint synchronized: non-impacting/cosmetic changes detected with zero educational content modification.',
    modifiedFiles: sourceContext.sources.map((s) => s.filePath),
    adaptedSections: [],
    preservedSections: VARIANT_TOP_LEVEL_SECTIONS[registration.contentType] || [],
  };

  return writeContentRecord(
    storedRecord.content,
    {
      model: storedRecord.provenance.model,
      provider: storedRecord.provenance.provider,
      sources: sourceContext.sources,
      lastAdaptedAt: now,
      adaptationHistory: [historyEntry],
    },
    {
      baseDir,
      allowOverwrite: true,
    }
  );
}

// ---------------------------------------------------------------------------
// SYSTEM-WIDE ADAPTATION AUDIT
// ---------------------------------------------------------------------------

/**
 * Audits adaptation status across all 543 entities in the QuickForma catalog.
 */
export function auditAdaptationStatus(options?: {
  baseDir?: string;
}): AdaptationAuditReport {
  const baseDir = options?.baseDir || process.cwd();
  const allRegistrations = getAllEntityRegistrations();

  let upToDateCount = 0;
  let adaptationRequiredCount = 0;
  let reviewRequiredCount = 0;
  let fingerprintUpdateOnlyCount = 0;
  let noRecordCount = 0;

  const entitiesRequiringAdaptation: AdaptationAuditReport['entitiesRequiringAdaptation'] = [];

  for (const reg of allRegistrations) {
    const stored = readContentRecord(reg.recordKey, baseDir);
    if (!stored) {
      noRecordCount++;
      continue;
    }

    const comp = inspectComprehensiveChange(reg.id, { baseDir });
    if (!comp.isDrifted) {
      upToDateCount++;
    } else if (comp.overallClassification === 'minor') {
      fingerprintUpdateOnlyCount++;
    } else if (comp.requiresHumanReview) {
      reviewRequiredCount++;
      entitiesRequiringAdaptation.push({
        entityId: reg.id,
        entityKind: reg.entityKind,
        contentType: reg.contentType,
        classification: comp.overallClassification,
        affectedSections: comp.affectedSections,
        action: comp.overallRecommendedAction,
        requiresHumanReview: true,
      });
    } else {
      adaptationRequiredCount++;
      entitiesRequiringAdaptation.push({
        entityId: reg.id,
        entityKind: reg.entityKind,
        contentType: reg.contentType,
        classification: comp.overallClassification,
        affectedSections: comp.affectedSections,
        action: comp.overallRecommendedAction,
        requiresHumanReview: false,
      });
    }
  }

  const summary = `CIS Adaptation Audit: ${allRegistrations.length} total entities. Up-To-Date: ${upToDateCount}, Adaptation Required: ${adaptationRequiredCount}, Review Required: ${reviewRequiredCount}, Fingerprint Sync Only: ${fingerprintUpdateOnlyCount}, Awaiting 1st Gen: ${noRecordCount}.`;

  return {
    timestamp: new Date().toISOString(),
    totalEntities: allRegistrations.length,
    upToDateCount,
    adaptationRequiredCount,
    reviewRequiredCount,
    fingerprintUpdateOnlyCount,
    noRecordCount,
    entitiesRequiringAdaptation,
    summary,
  };
}
