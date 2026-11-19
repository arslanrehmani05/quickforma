import fs from 'node:fs';
import path from 'node:path';
import { GenerationBrief, buildGenerationBrief } from './promptBuilder.ts';
import { GroundingContext, collectGroundingContext } from './contextCollector.ts';
import { EntityContent } from '../../types/content/index.ts';
import { validateEntityContent } from '../../types/content/validator.ts';
import { writeContentRecord, readContentRecord, WriteRecordResult } from './recordWriter.ts';
import { ENTITY_REGISTRY_LIST, getEntityRegistration } from '../../data/content/entityRegistry.ts';

export const ANTIGRAVITY_AGENT_MODEL = 'antigravity-gemini';

export interface PreparedAgentTask {
  entityId: string;
  entityName: string;
  entityKind: string;
  contentType: string;
  category: string;
  subcategory?: string;
  pillar: string;
  context: GroundingContext;
  brief: GenerationBrief;
  targetRecordKey: string;
}

export interface GenerationProgressDashboard {
  totalEntities: number;
  completedProduction: number;
  completedMock: number;
  pending: number;
  percentProductionComplete: number;
  byKind: {
    tools: { total: number; completed: number; pending: number };
    games: { total: number; completed: number; pending: number };
  };
  byContentType: {
    calculator: { total: number; completed: number };
    generator: { total: number; completed: number };
    developer_utility: { total: number; completed: number };
    cognitive_game: { total: number; completed: number };
  };
}

/**
 * Prepares the complete implementation grounding context and variant-specific prompt brief
 * for an entity, ready for Antigravity's Gemini agent to generate tailored content.
 */
export function prepareAgentTask(entityId: string): PreparedAgentTask {
  const registration = getEntityRegistration(entityId);
  if (!registration) {
    throw new Error(`Entity '${entityId}' not found in authoritative 543-entity registry.`);
  }

  const context = collectGroundingContext(entityId);
  const brief = buildGenerationBrief(context);

  return {
    entityId: registration.id,
    entityName: registration.name,
    entityKind: registration.entityKind,
    contentType: registration.contentType,
    category: registration.category,
    subcategory: registration.subcategory,
    pillar: registration.pillar,
    context,
    brief,
    targetRecordKey: registration.recordKey,
  };
}

/**
 * Strips optional markdown formatting fences (e.g. ```json ... ```) from agent output text.
 */
export function cleanJsonPayload(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith('```')) {
    const lines = trimmed.split('\n');
    const filtered = lines.filter((line, index) => {
      if (index === 0 && line.startsWith('```')) return false;
      if (index === lines.length - 1 && line.startsWith('```')) return false;
      return true;
    });
    return filtered.join('\n').trim();
  }
  return trimmed;
}

/**
 * Validates and atomically writes an agent-generated content record with full provenance,
 * cryptographic source fingerprints, and overwrite protection.
 */
export function saveAgentGeneratedRecord(
  content: EntityContent,
  options?: {
    baseDir?: string;
    allowOverwrite?: boolean;
    isMock?: boolean;
    model?: string;
  }
): WriteRecordResult {
  // 1. Runtime validation
  const validation = validateEntityContent(content);
  if (!validation.valid) {
    throw new Error(
      `Cannot save content record for '${content.id}'. Schema validation failed:\n${validation.errors.join('\n')}`
    );
  }

  // 2. Collect current grounding sources for cryptographic fingerprinting
  const context = collectGroundingContext(content.id);
  const isMock = !!options?.isMock;
  const provider = isMock ? 'mock_agent' : 'antigravity_agent';
  const model = options?.model || ANTIGRAVITY_AGENT_MODEL;

  return writeContentRecord(
    content,
    {
      model,
      provider,
      sources: context.sources,
    },
    {
      baseDir: options?.baseDir,
      allowOverwrite: options?.allowOverwrite,
    }
  );
}

/**
 * Generates grounded, 100% schema-compliant mock content for testing, test suites,
 * and CI verification without requiring live agent generation.
 */
export function generateMockContent(
  context: GroundingContext,
  brief: GenerationBrief
): EntityContent {
  const { entityId, entityName, entityKind, contentType, category, subcategory, pillar } = context;

  const baseContent = {
    id: entityId,
    name: entityName,
    entityKind,
    contentType,
    schemaVersion: '1.0.0',
    generationStatus: 'generated' as const,
    generationId: `gen_${entityKind}_${contentType}_${entityId}`,
    recordKey: `content/${entityKind}s/${contentType}/${entityId}.json`,
    category,
    subcategory,
    pillar,
    primaryTopic: `${entityName} Execution & Analysis`,
    searchIntent: 'informational' as const,
    relevantTerminology: [entityName.toLowerCase(), 'client-side calculation', 'workflow utility'],
    summaryDirectAnswer: `${entityName} is a 100% client-side ${entityKind} designed for ${category} tasks, executing completely in browser memory with zero server data transmission.`,
    seo: {
      title: `${entityName} - Free Client-Side Tool | QuickForma`,
      description: `Use ${entityName} for instant, secure ${category} workflows. 100% browser-based with zero signup required.`,
      keywords: [entityId.replace(/-/g, ' '), entityName.toLowerCase(), `${category} tool`],
    },
    atAGlance: {
      categoryLabel: `${category.toUpperCase()} Utility`,
      bestFor: 'Business professionals and operators',
      privacy: '100% Client-Side RAM',
      timeRequired: entityKind === 'game' ? '60 Seconds' : 'Under 1 Minute',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
    },
    overview: {
      whatItDoes: `Provides client-side execution for ${entityName}, performing calculations and data processing directly in browser state.`,
      whoShouldUseIt: `Professionals, developers, and operators working with ${category} workflows.`,
      whenToUseIt: `Whenever accurate, private ${entityName} computation is needed without network delays.`,
      whyItIsUseful: `Eliminates manual errors and ensures sensitive commercial numbers remain strictly local in browser memory.`,
    },
    keyFeatures: [
      { title: 'Zero Server Transmission', description: 'Executes 100% locally in browser memory without sending data to remote endpoints.' },
      { title: 'Instant Real-Time Execution', description: 'Updates outputs immediately as parameters change.' },
      { title: 'Deterministic Output', description: 'Produces mathematically consistent, verified outputs based on input values.' },
    ],
    howToUse: {
      steps: [
        { stepNumber: 1, title: 'Specify Input Values', instruction: `Enter initial parameters in the ${entityName} interactive interface.` },
        { stepNumber: 2, title: 'Review Generated Output', instruction: 'Inspect computed results and metrics displayed in the output panel.' },
        { stepNumber: 3, title: 'Export or Apply', instruction: 'Copy computed values or download generated files directly.' },
      ],
    },
    faqs: [
      { question: `Does ${entityName} send data to external servers?`, directAnswer: 'No, all logic runs 100% in client-side browser RAM.' },
      { question: `How accurate is the ${entityName}?`, directAnswer: 'Calculations adhere strictly to standard domain models and formulas.' },
      { question: `Can I use ${entityName} offline?`, directAnswer: 'Yes, once loaded in browser memory, all features function without an active internet connection.' },
    ],
    limitationsAndDisclaimers: [
      'Standard model assumes baseline operating parameters; review local regulations for specific jurisdiction requirements',
      'Informational utility that does not replace professional consultation',
    ],
    relatedEntityIds: [],
    lastUpdated: 'November 2026',
  };

  if (contentType === 'calculator') {
    return {
      ...baseContent,
      entityKind: 'tool',
      contentType: 'calculator',
      purposeAndUseCases: `Provides practical numerical estimation for ${entityName} scenarios.`,
      calculationMethodology: `Calculates output values using standard mathematical relationships derived from input variables.`,
      formula: {
        equationText: 'Primary Metric = Sum(Inputs) * Efficiency Ratio',
        variables: [
          { symbol: 'X', name: 'Primary Input', description: 'Core operational parameter', unit: 'units' },
          { symbol: 'R', name: 'Ratio', description: 'Standard conversion multiplier', unit: 'rate' },
        ],
      },
      workedExample: {
        title: `Standard ${entityName} Example`,
        scenarioDescription: 'Realistic baseline scenario illustrating input to output mapping.',
        inputs: [
          { name: 'input1', label: 'Primary Parameter', sampleValue: 1000, unit: 'USD' },
          { name: 'ratio', label: 'Efficiency Ratio', sampleValue: 1.25 },
        ],
        steps: [
          { stepIndex: 1, label: 'Compute Base Metric', calculation: '1000 * 1.25', result: '1,250' },
        ],
        finalResult: { label: 'Computed Output', value: '1,250' },
        interpretation: 'Represents the calculated result under baseline assumptions.',
      },
      interpretResults: {
        actionableGuidance: 'Use this baseline figure to inform operational quotas and budgetary projections.',
      },
      assumptionsAndLimitations: [
        'Assumes standard continuous operating efficiency',
      ],
    } as EntityContent;
  } else if (contentType === 'generator') {
    return {
      ...baseContent,
      entityKind: 'tool',
      contentType: 'generator',
      documentPurpose: `Generates structured templates for ${entityName} documentation.`,
      inputFieldExplanations: [
        { fieldName: 'partyName', label: 'Party Name', description: 'Full legal or commercial name', required: true },
        { fieldName: 'effectiveDate', label: 'Effective Date', description: 'Date of commencement', required: true },
      ],
      exportFormats: ['PDF', 'Print', 'Plain Text'],
      sampleDocument: {
        title: `Sample ${entityName} Document`,
        scenarioDescription: 'Standard commercial agreement scenario.',
        sampleInputFields: [{ label: 'Party A', value: 'QuickForma Corp' }],
        outputSummary: 'Generates standard documentation with required clauses.',
        keyIncludedSections: ['Parties', 'Terms', 'Signatures'],
      },
      practicalTips: [
        'Verify legal party names match official registration records',
      ],
      complianceNotice: {
        disclaimerText: 'This template is provided for informational and business utility purposes only and does not constitute formal legal counsel.',
        limitations: [
          'Template is not customized for specialized regulated industries',
        ],
      },
    } as EntityContent;
  } else if (contentType === 'developer_utility') {
    return {
      ...baseContent,
      entityKind: 'tool',
      contentType: 'developer_utility',
      technicalPurpose: `Processes and transforms technical payloads for ${entityName}.`,
      inputSpecification: {
        format: 'Raw UTF-8 text string',
        description: 'Textual input conforming to data format specification',
      },
      outputSpecification: {
        format: 'Transformed data string',
        description: 'Clean formatted output payload',
      },
      codeExample: {
        title: `Basic ${entityName} Transformation`,
        scenarioDescription: 'Developer processes raw payload string.',
        inputSnippet: '{"sample": "data"}',
        outputSnippet: '{\n  "sample": "data"\n}',
        explanation: 'Parses and serializes formatted structure.',
      },
      commonDiagnostics: [
        { errorPattern: 'Malformed input syntax', likelyCause: 'Unclosed quotes or brackets', remediationStep: 'Inspect payload syntax around highlighted position' },
      ],
      securityAndPrivacy: {
        executionEnvironment: '100% Client-Side Web Browser RAM',
        dataPersistence: 'Ephemeral in memory; zero browser storage retention',
        networkIsolation: 'Zero external network requests or telemetry emitted',
      },
      technicalLimitations: [
        'Maximum input buffer limited by available client browser heap memory',
      ],
    } as EntityContent;
  } else {
    return {
      ...baseContent,
      entityKind: 'game',
      contentType: 'cognitive_game',
      gameObjective: `Complete the ${entityName} cognitive challenge accurately within the timed session window.`,
      mechanics: [
        { phase: 'Stimulus Presentation', description: 'Visual trial presented on screen', scoringImpact: '+100 points for correct response' },
        { phase: 'Error Trial', description: 'Incorrect key or button response', scoringImpact: '-150 points penalty' },
      ],
      controls: [
        { action: 'Response Action', keyOrGesture: 'Keys 1-4 or Touch Input' },
      ],
      sessionStructure: '60-second timed sprint',
      difficultyProgression: {
        stagesOrLevels: 'Fixed duration session with adaptive cadence',
        adaptationTrigger: 'Cadence speeds up following consecutive correct responses',
      },
      scoringMethodology: {
        formulaDescription: 'Score = (Correct Hits * 100) - (Errors * 150) + Streak Bonus',
        penalties: '-150 points on error and streak counter reset',
      },
      skillsExercised: [
        { skillName: 'Cognitive Engagement', description: `Task-specific cognitive engagement required by ${entityName}` },
      ],
      educationalBackground: `Classic cognitive task paradigm adapted into an engaging 60-second mental challenge.`,
      gameplayTips: [
        { tipTitle: 'Focus on Rhythm', explanation: 'Maintain steady accuracy rather than rushing and incurring penalties.' },
      ],
    } as EntityContent;
  }
}

/**
 * Audits on-disk content progress across all 543 catalog entities.
 */
export function auditGenerationProgress(baseDir?: string): GenerationProgressDashboard {
  const root = baseDir || process.cwd();
  let completedProduction = 0;
  let completedMock = 0;
  let pending = 0;

  const byKind = {
    tools: { total: 0, completed: 0, pending: 0 },
    games: { total: 0, completed: 0, pending: 0 },
  };

  const byContentType = {
    calculator: { total: 0, completed: 0 },
    generator: { total: 0, completed: 0 },
    developer_utility: { total: 0, completed: 0 },
    cognitive_game: { total: 0, completed: 0 },
  };

  for (const entity of ENTITY_REGISTRY_LIST) {
    if (entity.entityKind === 'tool') byKind.tools.total++;
    else byKind.games.total++;

    byContentType[entity.contentType].total++;

    const record = readContentRecord(entity.recordKey, root);
    if (record) {
      if (record.provenance.provider === 'antigravity_agent' || record.provenance.provider === 'gemini_api') {
        completedProduction++;
        if (entity.entityKind === 'tool') byKind.tools.completed++;
        else byKind.games.completed++;
        byContentType[entity.contentType].completed++;
      } else {
        completedMock++;
      }
    } else {
      pending++;
      if (entity.entityKind === 'tool') byKind.tools.pending++;
      else byKind.games.pending++;
    }
  }

  return {
    totalEntities: ENTITY_REGISTRY_LIST.length,
    completedProduction,
    completedMock,
    pending,
    percentProductionComplete: Math.round((completedProduction / ENTITY_REGISTRY_LIST.length) * 100),
    byKind,
    byContentType,
  };
}

