import { EntityContent } from './index.ts';
import { ENTITY_REGISTRY } from '../../data/content/entityRegistry.ts';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

export function validateEntityContent(content: unknown): ValidationResult {
  const errors: string[] = [];

  if (!content || typeof content !== 'object') {
    return { valid: false, errors: ['Content must be a non-null object'] };
  }

  const c = content as Record<string, any>;

  // Base Identity Checks
  if (!isNonEmptyString(c.id)) {
    errors.push('Missing or empty id');
  }
  if (!isNonEmptyString(c.name)) {
    errors.push('Missing or empty name');
  }
  if (!['tool', 'game'].includes(c.entityKind)) {
    errors.push(`Invalid entityKind: ${c.entityKind}; must be 'tool' or 'game'`);
  }
  if (
    !['calculator', 'generator', 'developer_utility', 'cognitive_game'].includes(
      c.contentType
    )
  ) {
    errors.push(`Invalid contentType: ${c.contentType}`);
  }

  // Registry cross-reference check
  if (isNonEmptyString(c.id)) {
    const reg = ENTITY_REGISTRY[c.id];
    if (reg) {
      if (reg.entityKind !== c.entityKind) {
        errors.push(
          `Entity kind mismatch for '${c.id}': registered as '${reg.entityKind}', received '${c.entityKind}'`
        );
      }
      if (reg.contentType !== c.contentType) {
        errors.push(
          `Content type mismatch for '${c.id}': registered as '${reg.contentType}', received '${c.contentType}'`
        );
      }
    }
  }

  // Version and Lifecycle Metadata
  if (!isNonEmptyString(c.schemaVersion)) errors.push('Missing or empty schemaVersion');
  if (
    !['pending', 'draft', 'generated', 'reviewed', 'published'].includes(
      c.generationStatus
    )
  ) {
    errors.push(`Invalid generationStatus: ${c.generationStatus}`);
  }
  if (!isNonEmptyString(c.generationId)) errors.push('Missing or empty generationId');
  if (!isNonEmptyString(c.recordKey)) errors.push('Missing or empty recordKey');

  // Classification & Topics
  if (!isNonEmptyString(c.category)) errors.push('Missing or empty category');
  if (!isNonEmptyString(c.pillar)) errors.push('Missing or empty pillar');
  if (!isNonEmptyString(c.primaryTopic)) errors.push('Missing or empty primaryTopic');

  // SEO Checks
  if (!c.seo || typeof c.seo !== 'object') {
    errors.push('Missing seo object');
  } else {
    if (!isNonEmptyString(c.seo.title)) errors.push('Missing seo.title');
    if (!isNonEmptyString(c.seo.description)) errors.push('Missing seo.description');
    if (!Array.isArray(c.seo.keywords) || c.seo.keywords.length === 0) {
      errors.push('seo.keywords must be a non-empty array');
    }
  }

  // At a Glance Checks
  if (!c.atAGlance || typeof c.atAGlance !== 'object') {
    errors.push('Missing atAGlance object');
  } else {
    const requiredAtAGlance = [
      'categoryLabel',
      'bestFor',
      'privacy',
      'timeRequired',
      'cost',
      'lastUpdated',
    ];
    for (const key of requiredAtAGlance) {
      if (!isNonEmptyString(c.atAGlance[key])) {
        errors.push(`Missing or empty atAGlance.${key}`);
      }
    }
  }

  // Overview Checks
  if (!c.overview || typeof c.overview !== 'object') {
    errors.push('Missing overview object');
  } else {
    const requiredOverview = ['whatItDoes', 'whoShouldUseIt', 'whenToUseIt', 'whyItIsUseful'];
    for (const key of requiredOverview) {
      if (!isNonEmptyString(c.overview[key])) {
        errors.push(`Missing or empty overview.${key}`);
      }
    }
  }

  // Key Features Checks
  if (!Array.isArray(c.keyFeatures) || c.keyFeatures.length < 3) {
    errors.push('keyFeatures must contain at least 3 items');
  } else {
    c.keyFeatures.forEach((f: any, idx: number) => {
      if (!isNonEmptyString(f.title) || !isNonEmptyString(f.description)) {
        errors.push(`keyFeatures[${idx}] missing title or description`);
      }
    });
  }

  // How to Use Checks
  if (!c.howToUse || !Array.isArray(c.howToUse.steps) || c.howToUse.steps.length < 3) {
    errors.push('howToUse.steps must contain at least 3 steps');
  } else {
    c.howToUse.steps.forEach((s: any, idx: number) => {
      if (
        typeof s.stepNumber !== 'number' ||
        !isNonEmptyString(s.title) ||
        !isNonEmptyString(s.instruction)
      ) {
        errors.push(`howToUse.steps[${idx}] invalid: requires stepNumber, title, and instruction`);
      }
    });
  }

  // FAQs Checks
  if (!Array.isArray(c.faqs) || c.faqs.length < 3) {
    errors.push('faqs must contain at least 3 items');
  } else {
    c.faqs.forEach((faq: any, idx: number) => {
      if (!isNonEmptyString(faq.question) || !isNonEmptyString(faq.directAnswer)) {
        errors.push(`faqs[${idx}] missing question or directAnswer`);
      }
    });
  }

  // Limitations and Disclaimers
  if (!Array.isArray(c.limitationsAndDisclaimers) || c.limitationsAndDisclaimers.length === 0) {
    errors.push('limitationsAndDisclaimers must be a non-empty array');
  }

  // Domain-specific Checks
  if (c.contentType === 'calculator') {
    if (!isNonEmptyString(c.purposeAndUseCases)) {
      errors.push('Calculator requires purposeAndUseCases string');
    }
    if (!isNonEmptyString(c.calculationMethodology)) {
      errors.push('Calculator requires calculationMethodology string');
    }
    if (
      !c.workedExample ||
      !isNonEmptyString(c.workedExample.title) ||
      !isNonEmptyString(c.workedExample.scenarioDescription)
    ) {
      errors.push('Calculator requires workedExample with title and scenarioDescription');
    }
    if (
      !c.workedExample?.inputs ||
      !Array.isArray(c.workedExample.inputs) ||
      c.workedExample.inputs.length === 0
    ) {
      errors.push('Calculator workedExample requires inputs array');
    }
    if (
      !c.workedExample?.steps ||
      !Array.isArray(c.workedExample.steps) ||
      c.workedExample.steps.length === 0
    ) {
      errors.push('Calculator workedExample requires steps array');
    }
    if (
      !c.workedExample?.finalResult ||
      !isNonEmptyString(c.workedExample.finalResult.label) ||
      !isNonEmptyString(c.workedExample.finalResult.value)
    ) {
      errors.push('Calculator workedExample requires finalResult label and value');
    }
    if (!c.interpretResults || !isNonEmptyString(c.interpretResults.actionableGuidance)) {
      errors.push('Calculator requires interpretResults.actionableGuidance');
    }
    if (!Array.isArray(c.assumptionsAndLimitations)) {
      errors.push('Calculator requires assumptionsAndLimitations array');
    }
  } else if (c.contentType === 'generator') {
    if (!isNonEmptyString(c.documentPurpose)) {
      errors.push('Generator requires documentPurpose string');
    }
    if (!Array.isArray(c.inputFieldExplanations) || c.inputFieldExplanations.length === 0) {
      errors.push('Generator requires non-empty inputFieldExplanations array');
    }
    if (!Array.isArray(c.exportFormats) || c.exportFormats.length === 0) {
      errors.push('Generator requires non-empty exportFormats array');
    }
    if (
      !c.sampleDocument ||
      !isNonEmptyString(c.sampleDocument.title) ||
      !isNonEmptyString(c.sampleDocument.outputSummary)
    ) {
      errors.push('Generator requires sampleDocument with title and outputSummary');
    }
    if (!Array.isArray(c.practicalTips) || c.practicalTips.length === 0) {
      errors.push('Generator requires non-empty practicalTips array');
    }
    if (!c.complianceNotice || !isNonEmptyString(c.complianceNotice.disclaimerText)) {
      errors.push('Generator requires complianceNotice.disclaimerText');
    }
  } else if (c.contentType === 'developer_utility') {
    if (!isNonEmptyString(c.technicalPurpose)) {
      errors.push('Developer utility requires technicalPurpose');
    }
    if (!c.inputSpecification || !isNonEmptyString(c.inputSpecification.format)) {
      errors.push('Developer utility requires inputSpecification.format');
    }
    if (!c.outputSpecification || !isNonEmptyString(c.outputSpecification.format)) {
      errors.push('Developer utility requires outputSpecification.format');
    }
    if (
      !c.codeExample ||
      !isNonEmptyString(c.codeExample.inputSnippet) ||
      !isNonEmptyString(c.codeExample.outputSnippet)
    ) {
      errors.push('Developer utility requires codeExample with inputSnippet and outputSnippet');
    }
    if (!Array.isArray(c.commonDiagnostics) || c.commonDiagnostics.length === 0) {
      errors.push('Developer utility requires commonDiagnostics array');
    }
    if (
      !c.securityAndPrivacy ||
      !isNonEmptyString(c.securityAndPrivacy.executionEnvironment) ||
      !isNonEmptyString(c.securityAndPrivacy.networkIsolation)
    ) {
      errors.push(
        'Developer utility requires securityAndPrivacy with executionEnvironment and networkIsolation'
      );
    }
    if (!Array.isArray(c.technicalLimitations)) {
      errors.push('Developer utility requires technicalLimitations array');
    }
  } else if (c.contentType === 'cognitive_game') {
    if (!isNonEmptyString(c.gameObjective)) {
      errors.push('Cognitive game requires gameObjective');
    }
    if (!Array.isArray(c.mechanics) || c.mechanics.length === 0) {
      errors.push('Cognitive game requires non-empty mechanics array');
    }
    if (!Array.isArray(c.controls) || c.controls.length === 0) {
      errors.push('Cognitive game requires non-empty controls array');
    }
    if (!isNonEmptyString(c.sessionStructure)) {
      errors.push('Cognitive game requires sessionStructure string');
    }
    if (
      !c.difficultyProgression ||
      !isNonEmptyString(c.difficultyProgression.stagesOrLevels)
    ) {
      errors.push('Cognitive game requires difficultyProgression.stagesOrLevels');
    }
    if (
      !c.scoringMethodology ||
      !isNonEmptyString(c.scoringMethodology.formulaDescription) ||
      !isNonEmptyString(c.scoringMethodology.penalties)
    ) {
      errors.push(
        'Cognitive game requires scoringMethodology with formulaDescription and penalties'
      );
    }
    if (!Array.isArray(c.skillsExercised) || c.skillsExercised.length === 0) {
      errors.push('Cognitive game requires non-empty skillsExercised array');
    }
    if (!isNonEmptyString(c.educationalBackground)) {
      errors.push('Cognitive game requires educationalBackground string');
    }
    if (!Array.isArray(c.gameplayTips) || c.gameplayTips.length === 0) {
      errors.push('Cognitive game requires non-empty gameplayTips array');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateCatalogCoverage(
  contentRecords: Record<string, EntityContent>
): {
  covered: number;
  total: number;
  missingIds: string[];
  coveragePercentage: number;
} {
  const allRegistrations = Object.values(ENTITY_REGISTRY);
  const total = allRegistrations.length;
  const missingIds: string[] = [];

  for (const reg of allRegistrations) {
    if (!contentRecords[reg.id]) {
      missingIds.push(reg.id);
    }
  }

  const covered = total - missingIds.length;
  const coveragePercentage = total > 0 ? (covered / total) * 100 : 0;

  return {
    covered,
    total,
    missingIds,
    coveragePercentage,
  };
}
