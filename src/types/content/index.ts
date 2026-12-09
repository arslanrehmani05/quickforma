import { ToolSeoData } from '../seo.ts';
import { BaseEntityContent, ContentType, EntityKind } from './base.ts';
import { CalculatorContent } from './calculator.ts';
import { GeneratorContent } from './generator.ts';
import { DeveloperUtilityContent } from './developer.ts';
import { CognitiveGameContent, GameBenchmarkTier } from './game.ts';

export * from './base.ts';
export * from './calculator.ts';
export * from './generator.ts';
export * from './developer.ts';
export * from './game.ts';
export * from './registry.ts';

export type ToolContent =
  | CalculatorContent
  | GeneratorContent
  | DeveloperUtilityContent;

export type EntityContent = ToolContent | CognitiveGameContent;

export function isToolContent(content: EntityContent): content is ToolContent {
  return content.entityKind === 'tool';
}

export function isCognitiveGameContent(content: EntityContent): content is CognitiveGameContent {
  return content.entityKind === 'game' && content.contentType === 'cognitive_game';
}

export const isGameContent = isCognitiveGameContent;

export function isCalculatorContent(content: EntityContent): content is CalculatorContent {
  return content.contentType === 'calculator';
}

export function isGeneratorContent(content: EntityContent): content is GeneratorContent {
  return content.contentType === 'generator';
}

export function isDeveloperUtilityContent(
  content: EntityContent
): content is DeveloperUtilityContent {
  return content.contentType === 'developer_utility';
}

/**
 * Dedicated Tool Adapter: Converts any ToolContent variant (Calculator, Generator, or Developer Utility)
 * into a fully-compliant ToolSeoData structure consumed by the frozen 10-section ToolSeoWrapper.
 * Never drops required tool sections and preserves exact schema specifications.
 */
export function toolToToolSeoData(content: ToolContent): ToolSeoData {
  const seoData: ToolSeoData = {
    atAGlance: {
      heading: 'At a Glance',
      categoryLabel: content.atAGlance.categoryLabel,
      bestFor: content.atAGlance.bestFor,
      privacy: content.atAGlance.privacy,
      timeRequired: content.atAGlance.timeRequired,
      cost: content.atAGlance.cost,
      lastUpdated: content.atAGlance.lastUpdated,
      customItems: content.atAGlance.customMetrics?.map((m) => ({
        label: m.label,
        value: m.value,
        iconName: m.iconName,
      })),
    },
    overview: {
      heading: 'Quick Overview',
      whatItDoes: content.overview.whatItDoes,
      whoShouldUseIt: content.overview.whoShouldUseIt,
      whenToUseIt: content.overview.whenToUseIt,
      whyItIsUseful: content.overview.whyItIsUseful,
    },
    keyFeatures: {
      heading: 'Key Features & Capabilities',
      features: content.keyFeatures.map((f) => ({
        title: f.title,
        description: f.description,
        iconName: f.iconName,
      })),
    },
    howToUse: {
      heading: 'How to Use This Tool',
      steps: content.howToUse.steps.map((s) => ({
        stepNumber: s.stepNumber,
        title: s.title,
        description: s.instruction + (s.tip ? ` Tip: ${s.tip}` : ''),
      })),
    },
    faqs: {
      heading: 'Frequently Asked Questions',
      faqs: content.faqs.map((f) => ({
        question: f.question,
        answer: f.expandedAnswer ? `${f.directAnswer} ${f.expandedAnswer}` : f.directAnswer,
      })),
    },
    relatedToolIds: content.relatedEntityIds,
  };

  if (isCalculatorContent(content)) {
    seoData.workedExample = {
      heading: 'Worked Real-World Example',
      title: content.workedExample.title,
      scenarioDescription: content.workedExample.scenarioDescription,
      sampleInputs: content.workedExample.inputs.map((inp) => ({
        label: inp.label,
        value: `${inp.sampleValue}${inp.unit ? ' ' + inp.unit : ''}`,
      })),
      stepsExplanation: content.workedExample.steps.map(
        (st) => `${st.label}: ${st.calculation} = ${st.result}`
      ),
      finalOutput: content.workedExample.finalResult,
      summary: content.workedExample.interpretation,
    };

    seoData.howItWorks = {
      heading: 'How It Works (Math & Calculation Logic)',
      type: 'math',
      explanation: content.calculationMethodology,
      formulaText: content.formula ? content.formula.equationText : undefined,
      variables: content.formula
        ? content.formula.variables.map((v) => ({
            symbol: v.symbol,
            description: `${v.name} - ${v.description}${v.unit ? ` (${v.unit})` : ''}`,
          }))
        : undefined,
    };

    seoData.interpretResults = {
      heading: 'How to Interpret Your Results',
      typicalRanges: content.interpretResults.typicalIndustryRanges,
      goodVsBadOutput: content.interpretResults.goodVsBadBenchmarks,
      nextStepsGuidance: content.interpretResults.actionableGuidance,
    };

    if (content.assumptionsAndLimitations.length > 0) {
      seoData.commonMistakes = {
        heading: 'Assumptions & Boundary Conditions',
        mistakes: content.assumptionsAndLimitations.map((a) => ({
          mistake: a,
          whyItHappens: 'Inherent calculation boundary condition or standard modeling assumption',
          howToAvoid: 'Review specific business context before relying on baseline model results',
        })),
      };
    }
  } else if (isGeneratorContent(content)) {
    seoData.workedExample = {
      heading: 'Sample Document Scenario',
      title: content.sampleDocument.title,
      scenarioDescription: content.sampleDocument.scenarioDescription,
      sampleInputs: content.sampleDocument.sampleInputFields,
      stepsExplanation: content.sampleDocument.keyIncludedSections.map(
        (section, idx) => `Section ${idx + 1}: ${section}`
      ),
      finalOutput: {
        label: 'Generated Document Output',
        value: content.exportFormats.join(', '),
      },
      summary: content.sampleDocument.outputSummary,
    };

    seoData.howItWorks = {
      heading: 'Document Structure & Template Logic',
      type: 'logic',
      explanation: `${content.documentPurpose} Note: ${content.complianceNotice.disclaimerText}`,
      formulaText: `Supported Output Formats: ${content.exportFormats.join(' | ')}`,
      variables: content.inputFieldExplanations.map((f) => ({
        symbol: f.fieldName,
        description: `${f.label}: ${f.description} (${f.required ? 'Mandatory' : 'Optional'})`,
      })),
    };

    seoData.bestPractices = {
      heading: 'Practical Guidelines & Tips',
      practices: content.practicalTips.map((tip) => ({
        title: 'Drafting Guidance',
        description: tip,
      })),
    };

    if (content.complianceNotice.limitations.length > 0) {
      seoData.commonMistakes = {
        heading: 'Important Disclaimers & Limitations',
        mistakes: content.complianceNotice.limitations.map((lim) => ({
          mistake: lim,
          whyItHappens: 'Standard template constraint',
          howToAvoid: content.complianceNotice.disclaimerText,
        })),
      };
    }
  } else if (isDeveloperUtilityContent(content)) {
    seoData.workedExample = {
      heading: 'Worked Transformation Example',
      title: content.codeExample.title,
      scenarioDescription: content.codeExample.scenarioDescription,
      sampleInputs: [{ label: 'Input Payload', value: content.codeExample.inputSnippet }],
      stepsExplanation: [content.codeExample.explanation],
      finalOutput: {
        label: 'Transformed Output',
        value: content.codeExample.outputSnippet,
      },
      summary: content.technicalStandard
        ? `Specification: ${content.technicalStandard.standardName}`
        : content.technicalPurpose,
    };

    seoData.howItWorks = {
      heading: 'Technical Specification & Algorithm',
      type: 'technical',
      // Plain statement of where the work happens. (The record's securityAndPrivacy fields are internal notes, not page copy.)
      explanation: `${content.technicalPurpose.replace(/\.\s*$/, '')}. It runs in your browser, so what you paste or type is not sent to a server.`,
      formulaText: content.technicalStandard?.standardName,
      codeSnippet: content.codeExample.inputSnippet,
    };

    seoData.commonMistakes = {
      heading: 'Common Syntax & Formatting Errors',
      mistakes: content.commonDiagnostics.map((d) => ({
        mistake: d.errorPattern,
        whyItHappens: d.likelyCause,
        howToAvoid: d.remediationStep,
      })),
    };
  }

  return seoData;
}

/** Backward compatibility alias */
export const toToolSeoData = toolToToolSeoData;

/**
 * Game Presentation Schema: Preserves game-specific structure
 * (mechanics, controls, difficulty progression, scoring methodology, skills exercised)
 * without mutilating them into tool calculation structures.
 */
export interface GameSeoData {
  id: string;
  name: string;
  pillar: string;
  category: string;
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  atAGlance: {
    categoryLabel: string;
    bestFor: string;
    privacy: string;
    timeRequired: string;
    cost: string;
    lastUpdated: string;
  };
  overview: {
    whatItDoes: string;
    whoShouldUseIt: string;
    whenToUseIt: string;
    whyItIsUseful: string;
  };
  gameObjective: string;
  sessionStructure: string;
  mechanics: { phase: string; description: string; scoringImpact: string }[];
  controls: { action: string; keyOrGesture: string }[];
  difficultyProgression: { stagesOrLevels: string; adaptationTrigger: string };
  scoringMethodology: { formulaDescription: string; penalties: string; benchmarkTiers?: GameBenchmarkTier[] };
  skillsExercised: { skillName: string; description: string }[];
  educationalBackground?: string;
  performanceInterpretation?: string;
  howToPlay: { steps: { stepNumber: number; title: string; instruction: string }[] };
  gameplayTips: { tipTitle: string; explanation: string }[];
  faqs: { question: string; answer: string }[];
  limitationsAndDisclaimers: string[];
  relatedEntityIds: string[];
}

/**
 * Dedicated Game Adapter: Translates CognitiveGameContent into GameSeoData,
 * preserving 100% of game-specific mechanics and cognitive training fields.
 */
export function gameToGameSeoData(content: CognitiveGameContent): GameSeoData {
  return {
    id: content.id,
    name: content.name,
    pillar: content.pillar,
    category: content.category,
    seo: {
      title: content.seo.title,
      description: content.seo.description,
      keywords: content.seo.keywords,
    },
    atAGlance: {
      categoryLabel: content.atAGlance.categoryLabel,
      bestFor: content.atAGlance.bestFor,
      privacy: content.atAGlance.privacy,
      timeRequired: content.atAGlance.timeRequired,
      cost: content.atAGlance.cost,
      lastUpdated: content.atAGlance.lastUpdated,
    },
    overview: {
      whatItDoes: content.overview.whatItDoes,
      whoShouldUseIt: content.overview.whoShouldUseIt,
      whenToUseIt: content.overview.whenToUseIt,
      whyItIsUseful: content.overview.whyItIsUseful,
    },
    gameObjective: content.gameObjective,
    sessionStructure: content.sessionStructure,
    mechanics: content.mechanics,
    controls: content.controls,
    difficultyProgression: content.difficultyProgression,
    scoringMethodology: content.scoringMethodology,
    skillsExercised: content.skillsExercised,
    educationalBackground: content.educationalBackground,
    performanceInterpretation: content.performanceInterpretation,
    howToPlay: {
      steps: content.howToUse.steps.map((s) => ({
        stepNumber: s.stepNumber,
        title: s.title,
        instruction: s.instruction,
      })),
    },
    gameplayTips: content.gameplayTips,
    faqs: content.faqs.map((f) => ({
      question: f.question,
      answer: f.expandedAnswer ? `${f.directAnswer} ${f.expandedAnswer}` : f.directAnswer,
    })),
    limitationsAndDisclaimers: content.limitationsAndDisclaimers,
    relatedEntityIds: content.relatedEntityIds,
  };
}
