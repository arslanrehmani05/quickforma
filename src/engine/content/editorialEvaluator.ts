import fs from 'node:fs';
import path from 'node:path';
import {
  getEntityRegistration,
  getAllEntityRegistrations,
  ENTITY_REGISTRY,
} from '../../data/content/entityRegistry.ts';
import { EntityContent } from '../../types/content/index.ts';
import { ContentType, EntityKind } from '../../types/content/base.ts';
import { validateEntityContent } from '../../types/content/validator.ts';
import {
  readContentRecord,
  writeContentRecord,
  StoredContentRecord,
  RecordProvenance,
  EditorialStatus,
  EditorialReviewMetadata,
  WriteRecordResult,
} from './recordWriter.ts';
import { collectGroundingContext, GroundingContext } from './contextCollector.ts';
import { mergeAdaptedSections } from './adaptationEngine.ts';
import { ANTIGRAVITY_AGENT_MODEL } from './agentBridge.ts';

// ---------------------------------------------------------------------------
// TYPES & INTERFACES (Prompt 9 Specification)
// ---------------------------------------------------------------------------

export interface DeterministicCheckResult {
  checkName: string;
  category:
    | 'schema'
    | 'completeness'
    | 'placeholder'
    | 'duplication'
    | 'links_refs'
    | 'provenance';
  passed: boolean;
  message: string;
  flaggedSections?: string[];
}

export interface AgentQualityFinding {
  area: 'implementation_accuracy' | 'educational_usefulness' | 'seo_aeo' | 'editorial_quality';
  severity: 'critical' | 'warning' | 'info';
  section: string;
  finding: string;
  recommendation?: string;
  requiresHumanReview?: boolean;
}

export interface QualityReport {
  entityId: string;
  entityName: string;
  entityKind: EntityKind;
  contentType: ContentType;
  recordKey: string;
  editorialStatus: EditorialStatus;
  statusReason: string;
  overallScore: number; // 0-100 deterministic health score
  passedDeterministicChecks: boolean;
  deterministicChecks: DeterministicCheckResult[];
  agentFindings: AgentQualityFinding[];
  sectionsRequiringRevision: string[];
  sectionsRequiringHumanReview: string[];
  unsupportedClaims: string[];
  summary: string;
  timestamp: string;
}

export interface PreparedRevisionTask {
  entityId: string;
  entityName: string;
  entityKind: EntityKind;
  contentType: ContentType;
  currentStatus: EditorialStatus;
  overallScore: number;
  failingSections: string[];
  preservedSections: string[];
  qualityFindings: AgentQualityFinding[];
  brief: {
    systemInstructions: string;
    userPrompt: string;
  };
}

export interface EditorialAuditSummary {
  timestamp: string;
  totalEntities: number;
  byStatus: Record<EditorialStatus, number>;
  readyForEditorialReviewCount: number;
  approvedForPublishingCount: number;
  needsRevisionCount: number;
  needsHumanReviewCount: number;
  pendingGenerationCount: number;
  criticalIssuesCount: number;
  entitiesRequiringAttention: Array<{
    entityId: string;
    status: EditorialStatus;
    reasons: string[];
    sections: string[];
  }>;
  summary: string;
}

// ---------------------------------------------------------------------------
// DETERMINISTIC QUALITY EVALUATION ENGINE
// ---------------------------------------------------------------------------

const PLACEHOLDER_REGEX =
  /\b(lorem ipsum|todo|tbd|placeholder|insert here|example\.com|asdf|xxx|test description|\[company name\]|\[your company\]|\{your company\})\b/i;

const HIGH_STAKES_REGEX =
  /\b(guarantees irs approval|guaranteed investment return|cures depression|diagnoses adhd|certified medical diagnosis)\b/i;

/**
 * Runs 100% deterministic, automated quality rules on a content record.
 */
export function runDeterministicChecks(
  content: EntityContent,
  provenance?: RecordProvenance
): DeterministicCheckResult[] {
  const results: DeterministicCheckResult[] = [];
  const c = content as any;

  // 1. Schema Validation Check
  const schemaValidation = validateEntityContent(content);
  results.push({
    checkName: 'schema_validation',
    category: 'schema',
    passed: schemaValidation.valid,
    message: schemaValidation.valid
      ? 'Record conforms 100% to TypeScript discriminated schema variant.'
      : `Schema validation failed with ${schemaValidation.errors.length} error(s): ${schemaValidation.errors.slice(0, 3).join('; ')}`,
    flaggedSections: schemaValidation.valid ? [] : ['schema_root'],
  });

  // 2. Direct Answer Substance (AEO)
  // For 'lorem-ipsum-generator' and 'lorem-markdown-generator', 'lorem ipsum' and 'placeholder' are its official title/subject matter, not residue
  const entityPlaceholderRegex =
    content.id === 'lorem-ipsum-generator' || content.id === 'lorem-markdown-generator'
      ? /\b(todo|tbd|insert here|example\.com|asdf|xxx|test description|\[company name\]|\[your company\]|\{your company\})\b/i
      : PLACEHOLDER_REGEX;
  const directAnswer = typeof c.summaryDirectAnswer === 'string' ? c.summaryDirectAnswer.trim() : '';
  const directAnswerPass = directAnswer.length >= 40 && !entityPlaceholderRegex.test(directAnswer);
  results.push({
    checkName: 'direct_answer_substance',
    category: 'completeness',
    passed: directAnswerPass,
    message: directAnswerPass
      ? 'summaryDirectAnswer provides substantive, direct definition.'
      : 'summaryDirectAnswer is missing, too brief (<40 chars), or contains placeholder text.',
    flaggedSections: directAnswerPass ? [] : ['summaryDirectAnswer'],
  });

  // 3. Overview Completeness
  const overview = c.overview || {};
  const overviewFields = ['whatItDoes', 'whoShouldUseIt', 'whenToUseIt', 'whyItIsUseful'];
  const missingOverview = overviewFields.filter(
    (f) => typeof overview[f] !== 'string' || overview[f].trim().length < 25
  );
  results.push({
    checkName: 'overview_completeness',
    category: 'completeness',
    passed: missingOverview.length === 0,
    message:
      missingOverview.length === 0
        ? 'All 4 overview dimensions (what/who/when/why) are substantive.'
        : `Overview incomplete; deficient fields: ${missingOverview.join(', ')}`,
    flaggedSections: missingOverview.length > 0 ? ['overview'] : [],
  });

  // 4. Key Features Substance
  const features = Array.isArray(c.keyFeatures) ? c.keyFeatures : [];
  const validFeatures = features.filter(
    (f: any) =>
      typeof f.title === 'string' &&
      f.title.trim().length >= 3 &&
      typeof f.description === 'string' &&
      f.description.trim().length >= 20
  );
  const featuresPass = features.length >= 3 && validFeatures.length === features.length;
  results.push({
    checkName: 'features_substance',
    category: 'completeness',
    passed: featuresPass,
    message: featuresPass
      ? `Contains ${features.length} substantive feature cards.`
      : `Key features deficient: expected at least 3 cards with substantive descriptions.`,
    flaggedSections: featuresPass ? [] : ['keyFeatures'],
  });

  // 5. How To Use Steps
  const steps = Array.isArray(c.howToUse?.steps) ? c.howToUse.steps : [];
  const validSteps = steps.filter(
    (s: any) =>
      typeof s.stepNumber === 'number' &&
      typeof s.title === 'string' &&
      s.title.trim().length >= 3 &&
      typeof s.instruction === 'string' &&
      s.instruction.trim().length >= 20
  );
  const stepsPass = steps.length >= 3 && validSteps.length === steps.length;
  results.push({
    checkName: 'how_to_use_substance',
    category: 'completeness',
    passed: stepsPass,
    message: stepsPass
      ? `Step-by-step instructions contain ${steps.length} sequential, substantive steps.`
      : `How-to-use steps deficient: expected >= 3 sequential steps with instructions.`,
    flaggedSections: stepsPass ? [] : ['howToUse'],
  });

  // 6. SEO & Metadata Bounds
  const seo = c.seo || {};
  const titleLen = typeof seo.title === 'string' ? seo.title.trim().length : 0;
  const descLen = typeof seo.description === 'string' ? seo.description.trim().length : 0;
  const keywords = Array.isArray(seo.keywords) ? seo.keywords : [];
  const seoPass = titleLen >= 15 && titleLen <= 90 && descLen >= 45 && descLen <= 250 && keywords.length >= 2;
  results.push({
    checkName: 'seo_metadata_bounds',
    category: 'completeness',
    passed: seoPass,
    message: seoPass
      ? `SEO metadata well-proportioned (Title: ${titleLen} chars, Desc: ${descLen} chars, ${keywords.length} keywords).`
      : `SEO metadata out of bounds: Title (15-90), Desc (45-250), or Keywords (>=2) deficient.`,
    flaggedSections: seoPass ? [] : ['seo'],
  });

  // 7. FAQs Completeness
  const faqs = Array.isArray(c.faqs) ? c.faqs : [];
  const validFaqs = faqs.filter(
    (f: any) =>
      typeof f.question === 'string' &&
      f.question.trim().length >= 10 &&
      typeof f.directAnswer === 'string' &&
      f.directAnswer.trim().length >= 25
  );
  const faqsPass = faqs.length >= 2 && validFaqs.length === faqs.length;
  results.push({
    checkName: 'faqs_completeness',
    category: 'completeness',
    passed: faqsPass,
    message: faqsPass
      ? `Includes ${faqs.length} structured FAQ question/answer pairs.`
      : `FAQs deficient: expected >= 2 FAQs with substantive questions and direct answers.`,
    flaggedSections: faqsPass ? [] : ['faqs'],
  });

  // 8. Placeholder & Template Residue Scan
  const stringified = JSON.stringify(content);
  const placeholderMatch = stringified.match(entityPlaceholderRegex);
  results.push({
    checkName: 'placeholder_scan',
    category: 'placeholder',
    passed: !placeholderMatch,
    message: !placeholderMatch
      ? 'Zero template residue or placeholder keywords detected.'
      : `Placeholder pattern detected: '${placeholderMatch[0]}'`,
    flaggedSections: placeholderMatch ? ['text_content'] : [],
  });

  // 9. Text Duplication & Repetition Check
  const faqQuestions = faqs.map((f: any) => (f.question || '').toLowerCase().trim());
  const hasDuplicateFaq = new Set(faqQuestions).size !== faqQuestions.length;
  const whatItDoesMatchesDirectAnswer =
    typeof overview.whatItDoes === 'string' &&
    typeof directAnswer === 'string' &&
    overview.whatItDoes.trim() === directAnswer.trim();
  const overviewDuplication =
    typeof overview.whatItDoes === 'string' &&
    typeof overview.whyItIsUseful === 'string' &&
    overview.whatItDoes.trim() === overview.whyItIsUseful.trim();

  const duplicationPass = !hasDuplicateFaq && !whatItDoesMatchesDirectAnswer && !overviewDuplication;
  results.push({
    checkName: 'duplication_check',
    category: 'duplication',
    passed: duplicationPass,
    message: duplicationPass
      ? 'No duplicate FAQs or copy-pasted section narratives detected.'
      : 'Duplication detected between sections or duplicate FAQ questions found.',
    flaggedSections: duplicationPass ? [] : ['faqs', 'overview'],
  });

  // 10. Variant-Specific Structure Checks
  let variantPass = true;
  let variantMsg = '';
  const variantFlagged: string[] = [];

  switch (content.contentType) {
    case 'calculator': {
      const worked = c.workedExample;
      const formula = c.formula;
      if (!worked || !Array.isArray(worked.inputs) || worked.inputs.length === 0) {
        variantPass = false;
        variantFlagged.push('workedExample.inputs');
      }
      if (!worked || !Array.isArray(worked.steps) || worked.steps.length === 0) {
        variantPass = false;
        variantFlagged.push('workedExample.steps');
      }
      if (!formula || typeof formula.equationText !== 'string' || formula.equationText.length < 5) {
        variantPass = false;
        variantFlagged.push('formula');
      }
      variantMsg = variantPass
        ? 'Calculator worked example, inputs, steps, and formula are complete.'
        : `Calculator missing formula or workedExample inputs/steps.`;
      break;
    }
    case 'generator': {
      const sample = c.sampleDocument;
      const fields = c.inputFieldExplanations;
      const compliance = c.complianceNotice;
      if (!sample || !Array.isArray(sample.sampleInputFields) || sample.sampleInputFields.length === 0) {
        variantPass = false;
        variantFlagged.push('sampleDocument');
      }
      if (!Array.isArray(fields) || fields.length < 2) {
        variantPass = false;
        variantFlagged.push('inputFieldExplanations');
      }
      if (!compliance || typeof compliance.disclaimerText !== 'string' || compliance.disclaimerText.length < 30) {
        variantPass = false;
        variantFlagged.push('complianceNotice');
      }
      variantMsg = variantPass
        ? 'Document generator contains complete sample document, fields, and compliance notice.'
        : 'Document generator missing sample document, field explanations, or compliance notice.';
      break;
    }
    case 'developer_utility': {
      const inputSpec = c.inputSpecification;
      const outputSpec = c.outputSpecification;
      const sec = c.securityAndPrivacy;
      const codeEx = c.codeExample;
      if (!inputSpec || !outputSpec || typeof inputSpec.format !== 'string') {
        variantPass = false;
        variantFlagged.push('inputSpecification');
      }
      if (!sec || typeof sec.executionEnvironment !== 'string' || sec.executionEnvironment.length < 20) {
        variantPass = false;
        variantFlagged.push('securityAndPrivacy');
      }
      if (!codeEx || typeof codeEx.inputSnippet !== 'string') {
        variantPass = false;
        variantFlagged.push('codeExample');
      }
      variantMsg = variantPass
        ? 'Developer utility contains complete specifications, code example, and privacy notice.'
        : 'Developer utility missing input/output specification, code example, or security details.';
      break;
    }
    case 'cognitive_game': {
      const obj = c.gameObjective;
      const mechanics = c.mechanics;
      const scoring = c.scoringMethodology;
      const benchmarks = scoring?.benchmarkTiers || c.benchmarkTiers;
      const scoringDesc = typeof scoring === 'string' ? scoring : scoring?.formulaDescription;

      if (typeof obj !== 'string' || obj.length < 20) {
        variantPass = false;
        variantFlagged.push('gameObjective');
      }
      if (!Array.isArray(mechanics) || mechanics.length < 2) {
        variantPass = false;
        variantFlagged.push('mechanics');
      }
      if (typeof scoringDesc !== 'string' || scoringDesc.length < 20) {
        variantPass = false;
        variantFlagged.push('scoringMethodology');
      }
      if (!Array.isArray(benchmarks) || benchmarks.length < 2) {
        variantPass = false;
        variantFlagged.push('benchmarkTiers');
      }
      variantMsg = variantPass
        ? 'Cognitive game objective, mechanics, scoring methodology, and benchmark tiers are complete.'
        : 'Cognitive game missing game objective, mechanics array, scoring methodology, or benchmarks.';
      break;
    }
  }

  results.push({
    checkName: 'variant_structure',
    category: 'completeness',
    passed: variantPass,
    message: variantMsg,
    flaggedSections: variantFlagged,
  });

  // 11. Provenance Integrity
  const provPass =
    !!provenance &&
    provenance.entityId === content.id &&
    provenance.validationStatus === 'valid' &&
    Array.isArray(provenance.sourceFingerprints) &&
    provenance.sourceFingerprints.length > 0;

  results.push({
    checkName: 'provenance_integrity',
    category: 'provenance',
    passed: provPass,
    message: provPass
      ? `Provenance verified (${provenance?.provider}, model: ${provenance?.model}, ${provenance?.sourceFingerprints.length} source fingerprints).`
      : 'Provenance missing, entityId mismatch, or empty source fingerprints array.',
    flaggedSections: provPass ? [] : ['provenance'],
  });

  return results;
}

// ---------------------------------------------------------------------------
// QUALITY EVALUATION & EDITORIAL STATUS ORCHESTRATOR
// ---------------------------------------------------------------------------

/**
 * Performs a comprehensive evaluation of an entity's content record, combining
 * deterministic rules with substantive grounding analysis.
 */
export function evaluateEntityQuality(
  entityId: string,
  options?: { baseDir?: string }
): QualityReport {
  const baseDir = options?.baseDir || process.cwd();
  const registration = getEntityRegistration(entityId);
  if (!registration) {
    throw new Error(`Entity '${entityId}' not found in authoritative ENTITY_REGISTRY.`);
  }

  const storedRecord = readContentRecord(registration.recordKey, baseDir);
  if (!storedRecord) {
    return {
      entityId,
      entityName: registration.name,
      entityKind: registration.entityKind,
      contentType: registration.contentType,
      recordKey: registration.recordKey,
      editorialStatus: 'pending_generation',
      statusReason: 'No on-disk record exists yet. Awaiting initial generation.',
      overallScore: 0,
      passedDeterministicChecks: false,
      deterministicChecks: [],
      agentFindings: [
        {
          area: 'editorial_quality',
          severity: 'critical',
          section: 'root',
          finding: 'Record does not exist on disk.',
          recommendation: 'Run initial generation.',
        },
      ],
      sectionsRequiringRevision: ['all'],
      sectionsRequiringHumanReview: [],
      unsupportedClaims: [],
      summary: `Entity '${entityId}' is pending initial content generation.`,
      timestamp: new Date().toISOString(),
    };
  }

  const { content, provenance } = storedRecord;

  // 1. Run deterministic checks
  const deterministicChecks = runDeterministicChecks(content, provenance);
  const passedCount = deterministicChecks.filter((c) => c.passed).length;
  const overallScore = Math.round((passedCount / deterministicChecks.length) * 100);
  const passedDeterministicChecks = overallScore === 100;

  // 2. Substantive & Grounding Analysis
  const agentFindings: AgentQualityFinding[] = [];
  const sectionsRequiringRevision = new Set<string>();
  const sectionsRequiringHumanReview = new Set<string>();
  const unsupportedClaims: string[] = [];

  // Flag any deterministic failures
  deterministicChecks.forEach((dc) => {
    if (!dc.passed) {
      (dc.flaggedSections || []).forEach((sec) => sectionsRequiringRevision.add(sec));
      agentFindings.push({
        area: dc.category === 'schema' ? 'implementation_accuracy' : 'editorial_quality',
        severity: 'critical',
        section: (dc.flaggedSections || [])[0] || 'general',
        finding: dc.message,
        recommendation: `Fix ${dc.checkName} defect to meet quality baseline.`,
      });
    }
  });

  // Grounding check against implementation
  try {
    const groundingContext = collectGroundingContext(entityId);

    // If calculator: verify inputs in worked example
    if (content.contentType === 'calculator') {
      const calcContent = content as any;
      const workedInputs = (calcContent.workedExample?.inputs || []).map((i: any) =>
        (i.name || '').toLowerCase()
      );
      const extractedInputs = groundingContext.extractedInputs.map((i) => i.toLowerCase());

      // If worked example uses inputs completely absent from component state
      const hasCorrelatedInputs = workedInputs.some((wi: string) =>
        extractedInputs.some((ei: string) => ei.includes(wi) || wi.includes(ei))
      );

      if (workedInputs.length > 0 && !hasCorrelatedInputs && extractedInputs.length > 0) {
        agentFindings.push({
          area: 'implementation_accuracy',
          severity: 'warning',
          section: 'workedExample',
          finding: 'Worked example inputs do not closely correlate with extracted component input state.',
          recommendation: 'Verify input parameter names match component props/state.',
        });
      }
    }
  } catch {
    // If context collection fails, flag for review
    agentFindings.push({
      area: 'implementation_accuracy',
      severity: 'warning',
      section: 'provenance',
      finding: 'Could not resolve source context to verify implementation grounding.',
      requiresHumanReview: true,
    });
    sectionsRequiringHumanReview.add('source_grounding');
  }

  // Scan for high-stakes claims requiring disclaimer or human review
  const fullText = JSON.stringify(content);
  const highStakesMatch = fullText.match(HIGH_STAKES_REGEX);
  if (highStakesMatch) {
    unsupportedClaims.push(`High-stakes assertion: "${highStakesMatch[0]}"`);
    agentFindings.push({
      area: 'editorial_quality',
      severity: 'critical',
      section: 'claims_and_disclaimers',
      finding: `Detected high-stakes assertion "${highStakesMatch[0]}" that may create liability without disclaimers.`,
      recommendation: 'Add appropriate non-clinical or non-legal disclaimers or revise assertion.',
      requiresHumanReview: true,
    });
    sectionsRequiringHumanReview.add('claims_and_disclaimers');
  }

  // 3. Determine Editorial Status
  let editorialStatus: EditorialStatus = 'generated';
  let statusReason = '';

  const existingReviewStatus = provenance?.editorialReview?.status;

  if (sectionsRequiringHumanReview.size > 0) {
    editorialStatus = 'needs_human_review';
    statusReason = `Requires human editorial review: ${Array.from(sectionsRequiringHumanReview).join(', ')}`;
  } else if (!passedDeterministicChecks || sectionsRequiringRevision.size > 0) {
    editorialStatus = 'needs_revision';
    statusReason = `Failed ${deterministicChecks.length - passedCount} deterministic quality gate(s). Revision required.`;
  } else {
    // All deterministic gates passed, no critical issues
    if (existingReviewStatus === 'approved_for_publishing') {
      editorialStatus = 'approved_for_publishing';
      statusReason = 'Record previously approved for publishing and remains 100% compliant with quality gates.';
    } else {
      editorialStatus = 'ready_for_editorial_review';
      statusReason = 'Passed 100% of deterministic checks and grounding evaluations. Ready for final human sign-off.';
    }
  }

  const summary = `Quality Report for '${entityId}' [${editorialStatus.toUpperCase()}]: Score ${overallScore}% (${passedCount}/${deterministicChecks.length} checks passed). Findings: ${agentFindings.length}. Revisions needed: ${sectionsRequiringRevision.size}. Human review items: ${sectionsRequiringHumanReview.size}.`;

  return {
    entityId,
    entityName: registration.name,
    entityKind: registration.entityKind,
    contentType: registration.contentType,
    recordKey: registration.recordKey,
    editorialStatus,
    statusReason,
    overallScore,
    passedDeterministicChecks,
    deterministicChecks,
    agentFindings,
    sectionsRequiringRevision: Array.from(sectionsRequiringRevision),
    sectionsRequiringHumanReview: Array.from(sectionsRequiringHumanReview),
    unsupportedClaims,
    summary,
    timestamp: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// CONTROLLED REVISION WORKFLOW
// ---------------------------------------------------------------------------

/**
 * Prepares a surgical revision task brief instructing the Antigravity Gemini coding agent
 * to repair ONLY the specific sections flagged by the quality evaluator.
 */
export function prepareRevisionTask(
  entityId: string,
  options?: { baseDir?: string }
): PreparedRevisionTask {
  const baseDir = options?.baseDir || process.cwd();
  const report = evaluateEntityQuality(entityId, { baseDir });

  const storedRecord = readContentRecord(report.recordKey, baseDir);
  if (!storedRecord) {
    throw new Error(`Cannot prepare revision: Record for '${entityId}' not found.`);
  }

  const allSections = Object.keys(storedRecord.content).filter(
    (k) =>
      !['id', 'name', 'entityKind', 'contentType', 'schemaVersion', 'generationStatus', 'generationId', 'recordKey', 'category', 'subcategory', 'pillar'].includes(k)
  );

  const failingSections = report.sectionsRequiringRevision;
  const preservedSections = allSections.filter((s) => !failingSections.includes(s));

  const findingsText = report.agentFindings
    .map((f) => `- [${f.severity.toUpperCase()}] Section: \`${f.section}\` -> ${f.finding}`)
    .join('\n');

  const systemInstructions = `You are the QuickForma Content Intelligence System (CIS) Editorial Revision Agent.
You are performing a targeted, surgical revision of a content record that flagged quality or completeness defects.

STRICT REVISION RULES:
1. REVISE ONLY FAILING SECTIONS: Update ONLY: ${failingSections.map((s) => `\`${s}\``).join(', ')}.
2. PRESERVE PASSING SECTIONS: The following sections passed quality gates and are FROZEN: ${preservedSections.map((s) => `\`${s}\``).join(', ')}. Do NOT rewrite them.
3. NO PLACEHOLDER RESIDUE: Remove any generic text, placeholder phrases, or duplicate content.
4. ANSWER ENGINE OPTIMIZATION: Ensure direct answers, step instructions, and FAQs are specific and factual.
5. SCHEMA INTEGRITY: Return valid JSON matching the '${report.contentType}' schema variant.`;

  const userPrompt = `QUICKFORMA CIS EDITORIAL REVISION TASK: ${report.entityId} (${report.entityName})
================================================================
Variant:       ${report.contentType}
Status:        ${report.editorialStatus.toUpperCase()}
Score:         ${report.overallScore}% (${report.statusReason})

QUALITY FINDINGS TO REMEDY:
${findingsText || 'Address flagged completeness and substance requirements.'}

SECTIONS REQUIRING REVISION:
${failingSections.map((s) => `* ${s}`).join('\n')}

FROZEN SECTIONS (PRESERVE VERBATIM):
${preservedSections.join(', ')}

INSTRUCTIONS:
Provide the updated JSON properties for the failing sections to resolve all quality defects.`;

  return {
    entityId: report.entityId,
    entityName: report.entityName,
    entityKind: report.entityKind,
    contentType: report.contentType,
    currentStatus: report.editorialStatus,
    overallScore: report.overallScore,
    failingSections,
    preservedSections,
    qualityFindings: report.agentFindings,
    brief: {
      systemInstructions,
      userPrompt,
    },
  };
}

/**
 * Applies a revised partial payload to a record, validates it, re-evaluates quality,
 * and updates the editorial status.
 */
export function applyRevision(
  entityId: string,
  revisedPayload: Partial<EntityContent>,
  options?: {
    baseDir?: string;
    reviewer?: string;
    revisionReason?: string;
  }
): QualityReport {
  const baseDir = options?.baseDir || process.cwd();
  const registration = getEntityRegistration(entityId);
  if (!registration) {
    throw new Error(`Entity '${entityId}' not found.`);
  }

  const storedRecord = readContentRecord(registration.recordKey, baseDir);
  if (!storedRecord) {
    throw new Error(`Record '${entityId}' not found on disk.`);
  }

  // 1. Evaluate current defects to know which sections were failing
  const priorReport = evaluateEntityQuality(entityId, { baseDir });
  const allowedSections = priorReport.sectionsRequiringRevision.length > 0
    ? priorReport.sectionsRequiringRevision
    : Object.keys(revisedPayload);

  // 2. Mechanically merge revised sections, protecting frozen sections
  const mergedContent = mergeAdaptedSections(
    storedRecord.content,
    revisedPayload,
    allowedSections
  );

  // 3. Schema validation check
  const validation = validateEntityContent(mergedContent);
  if (!validation.valid) {
    throw new Error(
      `Revision rejected for '${entityId}': Schema validation failed after merge:\n${validation.errors.join('\n')}`
    );
  }

  // 4. Run quality evaluation on revised content
  const newChecks = runDeterministicChecks(mergedContent, storedRecord.provenance);
  const passedCount = newChecks.filter((c) => c.passed).length;
  const overallScore = Math.round((passedCount / newChecks.length) * 100);

  let newStatus: EditorialStatus = overallScore === 100 ? 'ready_for_editorial_review' : 'needs_revision';

  // 5. Build updated editorial review metadata
  const editorialReview: EditorialReviewMetadata = {
    status: newStatus,
    reviewedAt: new Date().toISOString(),
    reviewer: options?.reviewer || 'antigravity_agent',
    deterministicScore: overallScore,
    passedDeterministic: overallScore === 100,
    notes: options?.revisionReason || `Revised ${allowedSections.length} failing section(s).`,
  };

  // 6. Write record atomically
  writeContentRecord(
    mergedContent,
    {
      model: storedRecord.provenance.model || ANTIGRAVITY_AGENT_MODEL,
      provider: storedRecord.provenance.provider,
      sources: storedRecord.provenance.sourceFingerprints,
      editorialReview,
    },
    {
      baseDir,
      allowOverwrite: true,
    }
  );

  return evaluateEntityQuality(entityId, { baseDir });
}

// ---------------------------------------------------------------------------
// STATUS TRANSITION MANAGEMENT
// ---------------------------------------------------------------------------

/**
 * Manually or programmatically updates an entity's editorial status with strict transition guardrails.
 */
export function setEditorialStatus(
  entityId: string,
  newStatus: EditorialStatus,
  options?: {
    baseDir?: string;
    reviewer?: string;
    notes?: string;
    allowForce?: boolean;
  }
): QualityReport {
  const baseDir = options?.baseDir || process.cwd();
  const registration = getEntityRegistration(entityId);
  if (!registration) {
    throw new Error(`Entity '${entityId}' not found.`);
  }

  const storedRecord = readContentRecord(registration.recordKey, baseDir);
  if (!storedRecord) {
    throw new Error(`Cannot set editorial status: Record '${entityId}' does not exist on disk.`);
  }

  // Quality check guardrail
  const report = evaluateEntityQuality(entityId, { baseDir });

  // STRICT TRANSITION RULE: Cannot approve for publishing if quality checks failed
  if (newStatus === 'approved_for_publishing' && !options?.allowForce) {
    if (!report.passedDeterministicChecks) {
      throw new Error(
        `TRANSITION PROHIBITED: Cannot set status to 'approved_for_publishing' for '${entityId}'. Deterministic quality gates failed (Score: ${report.overallScore}%). Resolve defects first or pass allowForce: true.`
      );
    }
    if (report.sectionsRequiringHumanReview.length > 0) {
      throw new Error(
        `TRANSITION PROHIBITED: Cannot set status to 'approved_for_publishing' for '${entityId}'. Unresolved human review items exist: ${report.sectionsRequiringHumanReview.join(', ')}`
      );
    }
  }

  const editorialReview: EditorialReviewMetadata = {
    status: newStatus,
    reviewedAt: new Date().toISOString(),
    reviewer: options?.reviewer || 'human_editor',
    deterministicScore: report.overallScore,
    passedDeterministic: report.passedDeterministicChecks,
    notes: options?.notes || `Editorial status set to ${newStatus}.`,
  };

  writeContentRecord(
    storedRecord.content,
    {
      model: storedRecord.provenance.model,
      provider: storedRecord.provenance.provider,
      sources: storedRecord.provenance.sourceFingerprints,
      editorialReview,
    },
    {
      baseDir,
      allowOverwrite: true,
    }
  );

  return evaluateEntityQuality(entityId, { baseDir });
}

// ---------------------------------------------------------------------------
// SYSTEM-WIDE EDITORIAL AUDIT
// ---------------------------------------------------------------------------

/**
 * Audits editorial readiness across all 543 entities in the QuickForma catalog.
 */
export function auditEditorialQuality(options?: {
  baseDir?: string;
}): EditorialAuditSummary {
  const baseDir = options?.baseDir || process.cwd();
  const allRegistrations = getAllEntityRegistrations();

  const byStatus: Record<EditorialStatus, number> = {
    pending_generation: 0,
    generated: 0,
    needs_revision: 0,
    needs_human_review: 0,
    ready_for_editorial_review: 0,
    approved_for_publishing: 0,
  };

  let criticalIssuesCount = 0;
  const entitiesRequiringAttention: EditorialAuditSummary['entitiesRequiringAttention'] = [];

  for (const reg of allRegistrations) {
    const report = evaluateEntityQuality(reg.id, { baseDir });
    byStatus[report.editorialStatus] = (byStatus[report.editorialStatus] || 0) + 1;

    if (report.editorialStatus === 'needs_revision' || report.editorialStatus === 'needs_human_review') {
      criticalIssuesCount += report.agentFindings.filter((f) => f.severity === 'critical').length;
      entitiesRequiringAttention.push({
        entityId: reg.id,
        status: report.editorialStatus,
        reasons: report.agentFindings.map((f) => f.finding),
        sections: report.sectionsRequiringRevision,
      });
    }
  }

  const summary = `CIS Editorial Audit: 543 total entities. Ready For Review: ${byStatus.ready_for_editorial_review}, Approved: ${byStatus.approved_for_publishing}, Needs Revision: ${byStatus.needs_revision}, Needs Human Review: ${byStatus.needs_human_review}, Pending 1st Gen: ${byStatus.pending_generation}.`;

  return {
    timestamp: new Date().toISOString(),
    totalEntities: allRegistrations.length,
    byStatus,
    readyForEditorialReviewCount: byStatus.ready_for_editorial_review,
    approvedForPublishingCount: byStatus.approved_for_publishing,
    needsRevisionCount: byStatus.needs_revision,
    needsHumanReviewCount: byStatus.needs_human_review,
    pendingGenerationCount: byStatus.pending_generation,
    criticalIssuesCount,
    entitiesRequiringAttention,
    summary,
  };
}
