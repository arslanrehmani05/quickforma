import { describe, it, expect } from 'vitest';
import {
  CalculatorContent,
  GeneratorContent,
  DeveloperUtilityContent,
  CognitiveGameContent,
  isToolContent,
  isCalculatorContent,
  isGeneratorContent,
  isDeveloperUtilityContent,
  isCognitiveGameContent,
  toolToToolSeoData,
  gameToGameSeoData,
} from '../../src/types/content';
import {
  validateEntityContent,
  validateCatalogCoverage,
} from '../../src/types/content/validator';
import {
  ENTITY_REGISTRY,
  ENTITY_REGISTRY_LIST,
  getEntityRegistration,
  getEntitiesByKind,
  getEntitiesByContentType,
  getEntityRegistryStats,
} from '../../src/data/content/entityRegistry';

const mockCalculator: CalculatorContent = {
  id: 'freelance-hourly-rate-calculator',
  name: 'Freelance Hourly Rate Calculator',
  entityKind: 'tool',
  contentType: 'calculator',
  schemaVersion: '1.0.0',
  generationStatus: 'published',
  generationId: 'gen_tool_calculator_freelance-hourly-rate-calculator',
  recordKey: 'content/tools/calculator/freelance-hourly-rate-calculator.json',
  category: 'finance',
  subcategory: 'finance:profitability-margins',
  pillar: 'Finance',
  primaryTopic: 'Freelance Billable Rate Calculation',
  searchIntent: 'commercial',
  relevantTerminology: ['billable rate', 'overhead margin', 'self-employment tax buffer'],
  summaryDirectAnswer: 'Divide annual revenue requirements (target income plus overhead and tax liabilities) by net billable hours.',
  lastUpdated: 'November 2026',
  relatedEntityIds: ['break-even-calculator', 'roi-calculator'],
  seo: {
    title: 'Freelance Hourly Rate Calculator - Free Client-Side Tool',
    description: 'Calculate your exact billable hourly rate based on target income, expenses, and taxes.',
    keywords: ['freelance hourly rate', 'billable rate calculator', 'consultant pricing'],
  },
  atAGlance: {
    categoryLabel: 'Financial Calculator',
    bestFor: 'Freelancers & Consultants',
    privacy: '100% Client-Side RAM',
    timeRequired: 'Under 1 Minute',
    cost: 'Free Forever',
    lastUpdated: 'November 2026',
  },
  overview: {
    whatItDoes: 'Calculates the billable rate required to achieve target income after taxes and overhead.',
    whoShouldUseIt: 'Freelancers, consultants, and independent contractors.',
    whenToUseIt: 'When setting project pricing or reviewing annual billing rates.',
    whyItIsUseful: 'Prevents undercharging by accounting for unpaid admin time and self-employment taxes.',
  },
  keyFeatures: [
    { title: 'Tax Adjustment', description: 'Calculates pre-tax revenue needed for net income target.' },
    { title: 'Admin Overhead', description: 'Deducts non-billable hours from billable availability.' },
    { title: 'Vacation Buffer', description: 'Factors in unpaid vacation weeks.' },
  ],
  howToUse: {
    steps: [
      { stepNumber: 1, title: 'Input Net Income', instruction: 'Enter your desired annual take-home target.' },
      { stepNumber: 2, title: 'Add Expenses', instruction: 'Input annual overhead and tax rate.' },
      { stepNumber: 3, title: 'Set Hours', instruction: 'Input weekly hours and vacation weeks.' },
    ],
  },
  faqs: [
    { question: 'How is the hourly rate determined?', directAnswer: 'Total gross revenue required divided by annual billable hours.' },
    { question: 'Does this store my financial data?', directAnswer: 'No, all calculations run client-side in browser RAM.' },
    { question: 'Can I use this for agency rates?', directAnswer: 'Yes, factor in employee salaries under overhead.' },
  ],
  limitationsAndDisclaimers: [
    'Assumes consistent weekly billable hours throughout the operating year',
    'Does not provide individualized tax advice; consult a certified public accountant for regional tax liabilities',
  ],
  purposeAndUseCases: 'Provides freelancers with a defensible floor pricing rate before quoting client contracts.',
  calculationMethodology: 'Gross revenue required is calculated by scaling net income target for tax rate and adding business overhead. This gross figure is divided by annual billable hours (weeks worked multiplied by billable hours per week).',
  formula: {
    equationText: 'Hourly Rate = [Overhead + (Net Salary / (1 - Tax Rate))] / [(52 - Vacation) * Weekly Hours * Billable Ratio]',
    variables: [
      { symbol: 'Net Salary', name: 'Net Salary Target', description: 'Desired post-tax annual take-home pay', unit: 'USD' },
      { symbol: 'Overhead', name: 'Annual Overhead', description: 'Annual business costs, software, and insurance', unit: 'USD' },
      { symbol: 'Tax Rate', name: 'Effective Tax Rate', description: 'Combined self-employment and income tax rate', unit: '%' },
      { symbol: 'Billable Ratio', name: 'Billable Efficiency', description: 'Fraction of total work hours spent on client tasks', unit: '%' },
    ],
  },
  workedExample: {
    title: 'Consultant Transition Scenario',
    scenarioDescription: 'A consultant wanting $100k net salary with $10k annual overhead and 25% tax buffer.',
    inputs: [
      { name: 'targetIncome', label: 'Target Net Income', sampleValue: 100000, unit: 'USD' },
      { name: 'overhead', label: 'Overhead Expenses', sampleValue: 10000, unit: 'USD' },
    ],
    steps: [
      { stepIndex: 1, label: 'Gross Revenue Needed', calculation: '($100k / 0.75) + $10k', result: '$143,333' },
      { stepIndex: 2, label: 'Annual Billable Hours', calculation: '48 weeks * 30 hrs', result: '1,440 hours' },
    ],
    finalResult: { label: 'Recommended Minimum Hourly Rate', value: '$99.54 / hr' },
    interpretation: 'The consultant must charge at least $100/hr to achieve their net financial target after expenses.',
  },
  interpretResults: {
    goodVsBadBenchmarks: 'Rates below $50/hr for specialized knowledge work risk negative cash flow once self-employment taxes are deducted.',
    typicalIndustryRanges: 'Consultants typically charge between $75 and $200 per hour depending on technical domain.',
    actionableGuidance: 'Use this calculated baseline as your absolute floor when presenting quotes to prospective clients.',
  },
  assumptionsAndLimitations: [
    'Assumes zero uncollected invoices or bad debt',
    'Assumes non-billable overhead percentage remains steady across all 48 operating weeks',
  ],
};

const mockGenerator: GeneratorContent = {
  id: 'nda-template-generator',
  name: 'Simple NDA Agreement Generator',
  entityKind: 'tool',
  contentType: 'generator',
  schemaVersion: '1.0.0',
  generationStatus: 'published',
  generationId: 'gen_tool_generator_nda-template-generator',
  recordKey: 'content/tools/generator/nda-template-generator.json',
  category: 'documents',
  subcategory: 'documents:contracts-agreements',
  pillar: 'Documents',
  primaryTopic: 'Non-Disclosure Agreement Drafting',
  searchIntent: 'transactional',
  relevantTerminology: ['confidential information', 'unilateral NDA', 'mutual NDA', 'non-disclosure'],
  summaryDirectAnswer: 'Input disclosing and receiving party details, select confidentiality term, and export signature-ready PDF.',
  lastUpdated: 'November 2026',
  relatedEntityIds: ['freelance-contract-generator', 'contractor-agreement-generator'],
  seo: {
    title: 'Simple NDA Agreement Generator - Free Client-Side PDF Template',
    description: 'Generate standard non-disclosure agreements with client-side PDF export.',
    keywords: ['nda generator', 'free non disclosure agreement', 'confidentiality agreement'],
  },
  atAGlance: {
    categoryLabel: 'Document Generator',
    bestFor: 'Business Owners & Founders',
    privacy: '100% Client-Side RAM',
    timeRequired: '2 Minutes',
    cost: 'Free Forever',
    lastUpdated: 'November 2026',
  },
  overview: {
    whatItDoes: 'Generates professional mutual or unilateral confidentiality agreements.',
    whoShouldUseIt: 'Startups, freelancers, and businesses discussing proprietary projects.',
    whenToUseIt: 'Before sharing trade secrets, financial records, or product designs.',
    whyItIsUseful: 'Protects commercial assets without paying legal document subscription fees.',
  },
  keyFeatures: [
    { title: 'Bilateral & Unilateral Modes', description: 'Switch between one-way and two-way confidentiality obligations.' },
    { title: 'Custom Duration Clauses', description: 'Define confidentiality periods from 1 to 5 years or indefinite.' },
    { title: 'Client-Side PDF Generation', description: 'Export directly to formatted PDF without server submission.' },
  ],
  howToUse: {
    steps: [
      { stepNumber: 1, title: 'Choose Agreement Type', instruction: 'Select mutual or unilateral NDA.' },
      { stepNumber: 2, title: 'Fill Disclosing Parties', instruction: 'Enter legal names and addresses.' },
      { stepNumber: 3, title: 'Download PDF', instruction: 'Click export to generate clean signature-ready PDF.' },
    ],
  },
  faqs: [
    { question: 'Is this NDA legally binding?', directAnswer: 'Yes, when properly executed by authorized representatives of both parties.' },
    { question: 'Does QuickForma see my document details?', directAnswer: 'No, all document compilation happens in browser memory.' },
    { question: 'Can I choose the governing law jurisdiction?', directAnswer: 'Yes, specify state or country in the jurisdiction field.' },
  ],
  limitationsAndDisclaimers: [
    'This generated document is an informational template and does not constitute formal legal advice',
    'Complex cross-border intellectual property transactions should be reviewed by licensed legal counsel',
  ],
  documentPurpose: 'Creates standard commercial confidentiality agreements protecting trade secrets during exploratory discussions.',
  inputFieldExplanations: [
    { fieldName: 'disclosingParty', label: 'Disclosing Party Legal Name', description: 'Full registered corporate or individual name sharing confidential materials', required: true },
    { fieldName: 'receivingParty', label: 'Receiving Party Legal Name', description: 'Entity receiving proprietary materials', required: true },
    { fieldName: 'effectiveDate', label: 'Effective Date', description: 'Commencement date of confidentiality covenant', required: true },
  ],
  exportFormats: ['PDF', 'Plain Text', 'Print'],
  sampleDocument: {
    title: 'Mutual Non-Disclosure Agreement Sample',
    scenarioDescription: 'Two technology companies evaluating a software integration partnership.',
    sampleInputFields: [
      { label: 'Disclosing Party', value: 'Alpha Technologies LLC' },
      { label: 'Receiving Party', value: 'Beta Solutions Inc.' },
    ],
    outputSummary: 'Generates standard 3-page agreement with exclusions and governing law clauses.',
    keyIncludedSections: ['Definition of Confidential Information', 'Obligations of Receiving Party', 'Exclusions from Confidentiality', 'Term and Termination'],
  },
  practicalTips: [
    'Ensure specific definitions for sensitive technical trade secrets',
    'Verify that the person signing has authorized corporate signing authority',
  ],
  complianceNotice: {
    disclaimerText: 'This template is provided for informational and business utility purposes only and does not constitute attorney legal counsel.',
    jurisdictionGuidance: 'Review governing law provisions to ensure alignment with local state or international commercial contract standards.',
    limitations: [
      'Standard template does not include specialized government defense or HIPAA medical confidentiality provisions',
    ],
  },
};

const mockDeveloperUtility: DeveloperUtilityContent = {
  id: 'json-formatter-validator',
  name: 'JSON Formatter & Validator',
  entityKind: 'tool',
  contentType: 'developer_utility',
  schemaVersion: '1.0.0',
  generationStatus: 'published',
  generationId: 'gen_tool_developer_utility_json-formatter-validator',
  recordKey: 'content/tools/developer_utility/json-formatter-validator.json',
  category: 'developer',
  subcategory: 'developer:data-formats',
  pillar: 'Developer',
  primaryTopic: 'JSON Payload Formatting and Syntax Validation',
  searchIntent: 'transactional',
  relevantTerminology: ['JSON.parse', 'indentation', 'RFC 8259', 'syntax error diagnostics'],
  summaryDirectAnswer: 'Paste raw JSON text to validate syntax, locate parsing errors with line numbers, and format with uniform indentation.',
  lastUpdated: 'November 2026',
  relatedEntityIds: ['xml-json-converter', 'yaml-json-converter'],
  seo: {
    title: 'JSON Formatter & Validator - Instant Client-Side Parsing',
    description: 'Validate, format, and minify JSON payloads with line-numbered error diagnostics.',
    keywords: ['json validator', 'json formatter', 'beautify json', 'json lint'],
  },
  atAGlance: {
    categoryLabel: 'Developer Utility',
    bestFor: 'Software Engineers & API Developers',
    privacy: '100% Client-Side RAM',
    timeRequired: 'Instant',
    cost: 'Free Forever',
    lastUpdated: 'November 2026',
  },
  overview: {
    whatItDoes: 'Parses JSON text, detects syntax errors, and formats payloads with 2-space or 4-space indentation.',
    whoShouldUseIt: 'Backend, frontend, and DevOps engineers debugging API payloads.',
    whenToUseIt: 'When inspecting raw API responses, writing config files, or debugging parse errors.',
    whyItIsUseful: 'Provides immediate syntax error feedback without uploading sensitive tokens to remote servers.',
  },
  keyFeatures: [
    { title: 'Strict RFC 8259 Compliance', description: 'Catches trailing commas, unquoted keys, and single-quote syntax errors.' },
    { title: 'Format & Minify Options', description: 'Toggle between clean indented view and single-line compressed JSON.' },
    { title: 'Zero Network Transit', description: 'Safely paste tokens, secrets, and customer data in client memory.' },
  ],
  howToUse: {
    steps: [
      { stepNumber: 1, title: 'Paste JSON Text', instruction: 'Paste raw JSON into the input editor.' },
      { stepNumber: 2, title: 'Check Validation Status', instruction: 'Review green valid indicator or red syntax error marker.' },
      { stepNumber: 3, title: 'Copy Formatted Output', instruction: 'Click copy to clipboard or download formatted JSON file.' },
    ],
  },
  faqs: [
    { question: 'Does this send payload data to a backend server?', directAnswer: 'No, JavaScript JSON.parse runs entirely in client-side RAM.' },
    { question: 'Does it support JSON with comments (JSONC)?', directAnswer: 'Strict JSON rejects comments per RFC 8259, but our stripper handles them optionally.' },
    { question: 'What is the maximum payload size supported?', directAnswer: 'Up to 50MB comfortably depending on browser memory.' },
  ],
  limitationsAndDisclaimers: [
    'Extremely large payloads (>50MB) may experience UI latency depending on client machine RAM',
    'Strict mode enforces RFC 8259 specification and rejects non-standard single-quoted properties',
  ],
  technicalPurpose: 'Validates RFC 8259 conformity and re-indents hierarchical JSON payloads for improved readability.',
  inputSpecification: {
    format: 'Raw UTF-8 text string',
    description: 'Any textual representation expected to conform to JSON syntax rules',
    sampleSnippet: '{"name": "QuickForma", "version": 1}',
  },
  outputSpecification: {
    format: 'Pretty-printed or minified JSON text',
    description: 'Syntactically verified JSON string with uniform indentation',
    sampleSnippet: '{\n  "name": "QuickForma",\n  "version": 1\n}',
  },
  technicalStandard: {
    standardName: 'RFC 8259 / ECMA-404',
    specificationUrl: 'https://datatracker.ietf.org/doc/html/rfc8259',
    summary: 'The JavaScript Object Notation (JSON) Data Interchange Format',
  },
  codeExample: {
    title: 'Formatting Malformed JSON',
    scenarioDescription: 'Developer pastes raw API response with unescaped keys.',
    inputSnippet: '{"user":"alice","status":"active"}',
    outputSnippet: '{\n  "user": "alice",\n  "status": "active"\n}',
    explanation: 'Parses raw string into structured tree and renders with uniform 2-space indentation.',
  },
  commonDiagnostics: [
    { errorPattern: 'Unexpected token , in JSON at position ...', likelyCause: 'Trailing comma after final object or array property', remediationStep: 'Remove trailing comma before closing brace' },
    { errorPattern: 'Expected property name enclosed in double quotes', likelyCause: 'Single quotes or unquoted key used', remediationStep: 'Use standard double quotes for all object keys' },
  ],
  securityAndPrivacy: {
    executionEnvironment: '100% Client-Side Web Browser RAM',
    dataPersistence: 'Ephemeral in memory; zero browser storage retention',
    networkIsolation: 'Zero external network requests or telemetry emitted',
  },
  technicalLimitations: [
    'JavaScript maximum safe integer limit (Number.MAX_SAFE_INTEGER) applies to 64-bit integer values during parsing',
  ],
};

const mockCognitiveGame: CognitiveGameContent = {
  id: 'stroop-challenge',
  name: 'Stroop Interference Sprint',
  entityKind: 'game',
  contentType: 'cognitive_game',
  schemaVersion: '1.0.0',
  generationStatus: 'published',
  generationId: 'gen_game_cognitive_game_stroop-challenge',
  recordKey: 'content/games/cognitive_game/stroop-challenge.json',
  category: 'mind-suite',
  subcategory: 'attention',
  pillar: 'Cognitive',
  primaryTopic: 'Selective Attention and Cognitive Interference',
  searchIntent: 'informational',
  relevantTerminology: ['Stroop effect', 'interference', 'inhibitory control', 'reaction time'],
  summaryDirectAnswer: 'In the Stroop challenge, identify the color of the text while ignoring what the word spells.',
  lastUpdated: 'November 2026',
  relatedEntityIds: ['go-no-go', 'task-switch'],
  seo: {
    title: 'Stroop Color Challenge - Train Focus and Cognitive Inhibition',
    description: 'Challenge your focus with the classic Stroop color interference sprint.',
    keywords: ['stroop task', 'cognitive training', 'brain game', 'selective attention'],
  },
  atAGlance: {
    categoryLabel: 'Cognitive Game',
    bestFor: 'Knowledge Workers & Students',
    privacy: '100% Client-Side RAM',
    timeRequired: '60 Seconds',
    cost: 'Free Forever',
    lastUpdated: 'November 2026',
  },
  overview: {
    whatItDoes: 'Presents color words printed in mismatched font colors to exercise focus and response control.',
    whoShouldUseIt: 'Professionals seeking sharp mental warmup before deep work.',
    whenToUseIt: 'Daily morning mental priming or mid-day focus reset.',
    whyItIsUseful: 'Challenges cognitive control by requiring deliberate suppression of automatic word-reading reflexes.',
  },
  keyFeatures: [
    { title: 'Adaptive Interference Speed', description: 'Stimulus cadence speeds up as accuracy streaks increase.' },
    { title: 'Sub-Millisecond Timing', description: 'Measures response latency with precision.' },
    { title: 'Sprint Performance Rating', description: 'Calculates performance score balancing accuracy and speed.' },
  ],
  howToUse: {
    steps: [
      { stepNumber: 1, title: 'Observe Stimulus', instruction: 'Look at the color word displayed on screen.' },
      { stepNumber: 2, title: 'Select Ink Color', instruction: 'Select the color of the text, ignoring what the word spells.' },
      { stepNumber: 3, title: 'Maintain Streak', instruction: 'Answer as rapidly as possible without making errors.' },
    ],
  },
  faqs: [
    { question: 'What is the Stroop Effect?', directAnswer: 'A psychological finding showing reaction time latency when text meaning and font color conflict.' },
    { question: 'How long is each training round?', directAnswer: 'Each round lasts exactly 60 seconds.' },
    { question: 'Does this store personal cognitive data?', directAnswer: 'No, all trial data exists purely in transient browser memory.' },
  ],
  limitationsAndDisclaimers: [
    'This game is an educational cognitive challenge, not a medical diagnostic or clinical assessment tool',
    'Individual performance varies based on fatigue, device latency, and screen brightness',
  ],
  gameObjective: 'Correctly identify the font color of the word stimulus as rapidly as possible while ignoring the printed word meaning.',
  sessionStructure: '60-second timed sprint',
  mechanics: [
    { phase: 'Stimulus Presentation', description: 'Color word rendered in congruent or incongruent font color', scoringImpact: '+100 points for correct identification' },
    { phase: 'Error Response', description: 'Selecting the printed word meaning instead of font color', scoringImpact: '-150 points and streak reset' },
  ],
  controls: [
    { action: 'Select Color 1-4', keyOrGesture: 'Keys 1-4 or Touch Color Buttons' },
  ],
  difficultyProgression: {
    stagesOrLevels: 'Sprint duration is fixed at 60 seconds with progressive speed scaling',
    adaptationTrigger: 'Stimulus display duration decreases by 50ms after every 5 consecutive correct responses',
  },
  scoringMethodology: {
    formulaDescription: 'Score = (Correct Hits * 100) - (Errors * 150) + Streak Multiplier',
    penalties: '-150 points and streak counter reset on mismatch',
    benchmarkTiers: [
      { tierName: 'Novice', scoreThreshold: '0 - 1,500', description: 'Initial baseline performance while adapting to stimulus interference' },
      { tierName: 'Proficient', scoreThreshold: '1,501 - 3,000', description: 'Solid response inhibition with steady cadence' },
      { tierName: 'Advanced', scoreThreshold: '3,001+', description: 'Rapid selective attention and high streak consistency' },
    ],
  },
  skillsExercised: [
    { skillName: 'Inhibitory Control', description: 'Suppressing the automatic cognitive reflex to read printed text' },
    { skillName: 'Visual Processing Speed', description: 'Rapid discrimination of visual color hues under time constraints' },
  ],
  educationalBackground: 'First documented by psychologist J. Ridley Stroop in 1935, demonstrating that reading is an automatic cognitive process requiring active inhibition to overcome.',
  gameplayTips: [
    { tipTitle: 'Focus on Color Hue', explanation: 'Direct your gaze to a corner of the letters rather than reading the entire word.' },
    { tipTitle: 'Rhythm Over Rushing', explanation: 'A steady correct rhythm earns higher points than rushed mistakes that incur -150 point penalties.' },
  ],
  performanceInterpretation: 'Focus on your accuracy percentage before optimizing for raw response speed.',
};

describe('Content Architecture & Entity Registry Verification', () => {
  describe('Authoritative Entity Registry (510 Entities)', () => {
    it('contains exactly 510 registered entities with 100% catalog coverage', () => {
      const stats = getEntityRegistryStats();
      expect(stats.totalEntities).toBe(510);
      expect(stats.totalTools).toBe(478);
      expect(stats.totalGames).toBe(32);
      expect(stats.byContentType.calculator).toBe(405);
      expect(stats.byContentType.developer_utility).toBe(40);
      expect(stats.byContentType.generator).toBe(33);
      expect(stats.byContentType.cognitive_game).toBe(32);
    });

    it('enforces unique stable IDs across all 510 entities with zero duplicates', () => {
      const ids = ENTITY_REGISTRY_LIST.map((e) => e.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(510);
    });

    it('provides deterministic generation IDs and record keys for every entity', () => {
      for (const entry of ENTITY_REGISTRY_LIST) {
        expect(entry.id).toBeTruthy();
        expect(entry.generationId).toBe(`gen_${entry.entityKind}_${entry.contentType}_${entry.id}`);
        expect(entry.recordKey).toBe(`content/${entry.entityKind}s/${entry.contentType}/${entry.id}.json`);
        expect(entry.schemaVersion).toBe('1.0.0');
      }
    });

    it('supports fast registry lookups and partition queries', () => {
      const tool = getEntityRegistration('freelance-hourly-rate-calculator');
      expect(tool).toBeDefined();
      expect(tool?.contentType).toBe('calculator');
      expect(tool?.entityKind).toBe('tool');

      const game = getEntityRegistration('stroop-challenge');
      expect(game).toBeDefined();
      expect(game?.contentType).toBe('cognitive_game');
      expect(game?.entityKind).toBe('game');

      expect(getEntitiesByKind('tool').length).toBe(478);
      expect(getEntitiesByKind('game').length).toBe(32);
      expect(getEntitiesByContentType('generator').length).toBe(33);
      expect(getEntitiesByContentType('developer_utility').length).toBe(40);
    });
  });

  describe('Type System & Discriminated Unions', () => {
    it('correctly discriminates all entity kinds and content types with type guards', () => {
      expect(isToolContent(mockCalculator)).toBe(true);
      expect(isCalculatorContent(mockCalculator)).toBe(true);
      expect(isGeneratorContent(mockCalculator)).toBe(false);
      expect(isCognitiveGameContent(mockCalculator)).toBe(false);

      expect(isToolContent(mockGenerator)).toBe(true);
      expect(isGeneratorContent(mockGenerator)).toBe(true);
      expect(isCalculatorContent(mockGenerator)).toBe(false);

      expect(isToolContent(mockDeveloperUtility)).toBe(true);
      expect(isDeveloperUtilityContent(mockDeveloperUtility)).toBe(true);

      expect(isCognitiveGameContent(mockCognitiveGame)).toBe(true);
      expect(isToolContent(mockCognitiveGame)).toBe(false);
    });
  });

  describe('Validation Engine (validateEntityContent)', () => {
    it('validates compliant representative instances of all 4 variants with 0 errors', () => {
      const calcRes = validateEntityContent(mockCalculator);
      expect(calcRes.valid).toBe(true);
      expect(calcRes.errors).toEqual([]);

      const genRes = validateEntityContent(mockGenerator);
      expect(genRes.valid).toBe(true);
      expect(genRes.errors).toEqual([]);

      const devRes = validateEntityContent(mockDeveloperUtility);
      expect(devRes.valid).toBe(true);
      expect(devRes.errors).toEqual([]);

      const gameRes = validateEntityContent(mockCognitiveGame);
      expect(gameRes.valid).toBe(true);
      expect(gameRes.errors).toEqual([]);
    });

    it('rejects null or non-object payloads', () => {
      expect(validateEntityContent(null).valid).toBe(false);
      expect(validateEntityContent('invalid string').valid).toBe(false);
    });

    it('rejects entity kind or content type mismatches against the authoritative registry', () => {
      const mismatchedKind = { ...mockCalculator, entityKind: 'game' };
      const res1 = validateEntityContent(mismatchedKind);
      expect(res1.valid).toBe(false);
      expect(res1.errors.some((e) => e.includes('Entity kind mismatch'))).toBe(true);

      const mismatchedType = { ...mockCalculator, contentType: 'generator' };
      const res2 = validateEntityContent(mismatchedType);
      expect(res2.valid).toBe(false);
      expect(res2.errors.some((e) => e.includes('Content type mismatch'))).toBe(true);
    });

    it('rejects entities with deficient features, steps, FAQs, or limitations', () => {
      const deficient = {
        ...mockCalculator,
        keyFeatures: [{ title: 'Single Feature', description: 'Desc' }],
        howToUse: { steps: [] },
        faqs: [],
        limitationsAndDisclaimers: [],
      };
      const res = validateEntityContent(deficient);
      expect(res.valid).toBe(false);
      expect(res.errors.some((e) => e.includes('keyFeatures must contain at least 3'))).toBe(true);
      expect(res.errors.some((e) => e.includes('howToUse.steps must contain at least 3'))).toBe(true);
      expect(res.errors.some((e) => e.includes('faqs must contain at least 3'))).toBe(true);
      expect(res.errors.some((e) => e.includes('limitationsAndDisclaimers must be a non-empty array'))).toBe(true);
    });

    it('rejects variant-specific missing required fields', () => {
      const invalidCalc = { ...mockCalculator, calculationMethodology: '' };
      expect(validateEntityContent(invalidCalc).valid).toBe(false);

      const invalidGen = { ...mockGenerator, complianceNotice: undefined };
      expect(validateEntityContent(invalidGen).valid).toBe(false);

      const invalidDev = { ...mockDeveloperUtility, inputSpecification: undefined };
      expect(validateEntityContent(invalidDev).valid).toBe(false);

      const invalidGame = { ...mockCognitiveGame, gameObjective: '' };
      expect(validateEntityContent(invalidGame).valid).toBe(false);
    });
  });

  describe('Catalog Coverage Validator (validateCatalogCoverage)', () => {
    it('accurately computes coverage percentage and missing IDs', () => {
      const sampleRecords = {
        'freelance-hourly-rate-calculator': mockCalculator,
        'nda-template-generator': mockGenerator,
      };
      const coverage = validateCatalogCoverage(sampleRecords);
      expect(coverage.total).toBe(510);
      expect(coverage.covered).toBe(2);
      expect(coverage.missingIds.length).toBe(508);
      expect(coverage.coveragePercentage).toBeCloseTo((2 / 510) * 100, 2);
    });
  });

  describe('Presentation Adapters (Tool & Game)', () => {
    it('toolToToolSeoData maps CalculatorContent into compliant 10-section ToolSeoData', () => {
      const seoData = toolToToolSeoData(mockCalculator);

      expect(seoData.atAGlance?.categoryLabel).toBe('Financial Calculator');
      expect(seoData.overview?.whatItDoes).toContain('billable rate required');
      expect(seoData.keyFeatures?.features.length).toBe(3);
      expect(seoData.howToUse?.steps.length).toBe(3);
      expect(seoData.faqs?.faqs.length).toBe(3);
      expect(seoData.workedExample?.finalOutput.value).toBe('$99.54 / hr');
      expect(seoData.howItWorks?.type).toBe('math');
      expect(seoData.howItWorks?.formulaText).toContain('Hourly Rate');
      expect(seoData.interpretResults?.typicalRanges).toContain('Consultants typically charge');
      expect(seoData.commonMistakes?.mistakes.length).toBe(2);
    });

    it('toolToToolSeoData maps GeneratorContent with practical tips and disclaimers', () => {
      const seoData = toolToToolSeoData(mockGenerator);

      expect(seoData.atAGlance?.categoryLabel).toBe('Document Generator');
      expect(seoData.workedExample?.title).toBe('Mutual Non-Disclosure Agreement Sample');
      expect(seoData.howItWorks?.type).toBe('logic');
      expect(seoData.bestPractices?.practices.length).toBe(2);
      expect(seoData.commonMistakes?.mistakes.length).toBe(1);
    });

    it('toolToToolSeoData maps DeveloperUtilityContent with technical specs and diagnostics', () => {
      const seoData = toolToToolSeoData(mockDeveloperUtility);

      expect(seoData.atAGlance?.categoryLabel).toBe('Developer Utility');
      expect(seoData.howItWorks?.type).toBe('technical');
      expect(seoData.howItWorks?.formulaText).toBe('RFC 8259 / ECMA-404');
      expect(seoData.commonMistakes?.mistakes.length).toBe(2);
    });

    it('gameToGameSeoData preserves 100% of game-specific mechanics and cognitive training fields', () => {
      const gameData = gameToGameSeoData(mockCognitiveGame);

      expect(gameData.id).toBe('stroop-challenge');
      expect(gameData.gameObjective).toContain('Correctly identify the font color');
      expect(gameData.sessionStructure).toBe('60-second timed sprint');
      expect(gameData.mechanics.length).toBe(2);
      expect(gameData.controls.length).toBe(1);
      expect(gameData.scoringMethodology.penalties).toContain('-150 points');
      expect(gameData.scoringMethodology.benchmarkTiers?.length).toBe(3);
      expect(gameData.skillsExercised.length).toBe(2);
      expect(gameData.skillsExercised[0].skillName).toBe('Inhibitory Control');
      expect(gameData.gameplayTips.length).toBe(2);
      expect(gameData.limitationsAndDisclaimers.length).toBe(2);
    });
  });
});
