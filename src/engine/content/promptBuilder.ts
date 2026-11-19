import { GroundingContext } from './contextCollector.ts';

export interface GenerationBrief {
  systemPrompt: string;
  userPrompt: string;
  expectedContentType: string;
  entityId: string;
}

const SYSTEM_PROMPT = `You are QuickForma's Content Intelligence Engine, responsible for generating world-class educational and reference content for 100% client-side business tools and cognitive challenges.

NON-NEGOTIABLE CORE DIRECTIVES:
1. STRICT GROUNDING IN SOURCE CODE:
   - Ground all functionality, calculations, inputs, outputs, controls, and mechanics directly in the provided component implementation.
   - NEVER invent features, controls, or equations that do not exist in the code.
2. ZERO FABRICATION & PROHIBITED CLAIMS:
   - FOR CALCULATORS: Only provide closed-form mathematical equations if the tool actually calculates them. State boundary conditions honestly.
   - FOR GENERATORS: Never promise or imply legal compliance, legal enforceability, or official validity. Include explicit disclaimers that templates are informational references, not formal attorney legal counsel.
   - FOR DEVELOPER TOOLS: Do not invent RFC numbers or time complexity claims (e.g. O(N)) unless explicitly verified. Note that all execution is 100% client-side in browser RAM with zero network telemetry.
   - FOR COGNITIVE GAMES: Never make clinical, medical, or unsubstantiated neuroscience claims. Do not claim games "cure", "boost IQ", or provide "scientific benchmarks". Ground explanations in actual task rules, response latency, and defensible cognitive engagement (e.g. mental arithmetic, selective attention, spatial transformation).
3. SEARCH & ANSWER ENGINE OPTIMIZATION (SEO/AEO):
   - Provide natural, high-signal educational explanations without keyword stuffing.
   - Write clear, concise 40-60 word direct answers suitable for search engine snippet extraction.
   - Structure FAQs as genuine user questions with direct, immediate answers.
4. STRICT JSON OUTPUT FORMAT:
   - Your response must be ONLY valid JSON matching the requested schema.
   - Do NOT wrap the JSON in conversational filler or introductory text.`;

export function buildGenerationBrief(context: GroundingContext): GenerationBrief {
  const {
    entityId,
    entityName,
    entityKind,
    contentType,
    category,
    subcategory,
    pillar,
    sources,
    primaryComponentSource,
    utilitySource,
    extractedInputs,
    extractedOutputs,
    extractedFormulasOrRules,
  } = context;

  const userPrompt = `Generate a complete, high-quality, fully-populated content record for QuickForma entity:
- ID: "${entityId}"
- Name: "${entityName}"
- Kind: "${entityKind}"
- Content Type: "${contentType}"
- Category: "${category}"
- Subcategory: "${subcategory || 'N/A'}"
- Pillar: "${pillar}"

GROUND-TRUTH IMPLEMENTATION CONTEXT:
Sources analyzed:
${sources.map((s) => `- ${s.filePath} (SHA-256: ${s.fingerprintSha256.slice(0, 12)}...)`).join('\n')}

Extracted UI Inputs:
${extractedInputs.length > 0 ? extractedInputs.map((i) => `  * ${i}`).join('\n') : '  * Standard interactive inputs'}

Extracted Outputs / State Keys:
${extractedOutputs.length > 0 ? extractedOutputs.map((o) => `  * ${o}`).join('\n') : '  * Result presentation metrics'}

${extractedFormulasOrRules.length > 0 ? `Extracted Rules/Comments:\n${extractedFormulasOrRules.map((r) => `  * ${r}`).join('\n')}\n` : ''}

Primary Component Source Code:
\`\`\`tsx
${primaryComponentSource.slice(0, 5000)}
\`\`\`

${utilitySource ? `Utility / Calculation Engine Source Code:\n\`\`\`ts\n${utilitySource.slice(0, 3000)}\n\`\`\`\n` : ''}

REQUIRED JSON SCHEMA STRUCTURE FOR CONTENT TYPE '${contentType}':
Return a single JSON object with the exact fields below:

{
  "id": "${entityId}",
  "name": "${entityName}",
  "entityKind": "${entityKind}",
  "contentType": "${contentType}",
  "schemaVersion": "1.0.0",
  "generationStatus": "generated",
  "generationId": "gen_${entityKind}_${contentType}_${entityId}",
  "recordKey": "content/${entityKind}s/${contentType}/${entityId}.json",
  "category": "${category}",
  "subcategory": "${subcategory || ''}",
  "pillar": "${pillar}",
  "primaryTopic": "<Primary domain topic>",
  "searchIntent": "informational" | "transactional" | "commercial",
  "relevantTerminology": ["<term 1>", "<term 2>", "<term 3>"],
  "summaryDirectAnswer": "<Concise 40-60 word snippet-ready summary of what this entity does and how it operates>",
  "seo": {
    "title": "<SEO title under 65 chars - format: Name - Free Client-Side Tool | QuickForma>",
    "description": "<Meta description under 160 chars summarizing benefit, privacy, and speed>",
    "keywords": ["<keyword 1>", "<keyword 2>", "<keyword 3>", "<keyword 4>"]
  },
  "atAGlance": {
    "categoryLabel": "<Human label for category>",
    "bestFor": "<Target user group>",
    "privacy": "100% Client-Side RAM",
    "timeRequired": "<e.g. Under 1 Minute or 60 Seconds>",
    "cost": "Free Forever",
    "lastUpdated": "November 2026"
  },
  "overview": {
    "whatItDoes": "<Clear 2-3 sentence explanation grounded in code>",
    "whoShouldUseIt": "<Specific user profiles who benefit>",
    "whenToUseIt": "<Concrete business or operational workflow scenarios>",
    "whyItIsUseful": "<Core problem solved and pain point avoided>"
  },
  "keyFeatures": [
    { "title": "<Feature 1>", "description": "<Description grounded in code>" },
    { "title": "<Feature 2>", "description": "<Description grounded in code>" },
    { "title": "<Feature 3>", "description": "<Description grounded in code>" }
  ],
  "howToUse": {
    "steps": [
      { "stepNumber": 1, "title": "<Step 1>", "instruction": "<Step 1 instruction>" },
      { "stepNumber": 2, "title": "<Step 2>", "instruction": "<Step 2 instruction>" },
      { "stepNumber": 3, "title": "<Step 3>", "instruction": "<Step 3 instruction>" }
    ]
  },
  "faqs": [
    { "question": "<FAQ 1>", "directAnswer": "<40-50 word direct answer>" },
    { "question": "<FAQ 2>", "directAnswer": "<40-50 word direct answer>" },
    { "question": "<FAQ 3>", "directAnswer": "<40-50 word direct answer>" }
  ],
  "limitationsAndDisclaimers": [
    "<Honest limitation 1>",
    "<Honest limitation 2>"
  ],
  "relatedEntityIds": [],

  ${
    contentType === 'calculator'
      ? `"purposeAndUseCases": "<Detailed practical use cases>",
  "calculationMethodology": "<Detailed explanation of the calculation logic>",
  "formula": {
    "equationText": "<Formula equation>",
    "variables": [
      { "symbol": "<Symbol>", "name": "<Name>", "description": "<Description>" }
    ]
  },
  "workedExample": {
    "title": "<Realistic Worked Scenario Title>",
    "scenarioDescription": "<Realistic business scenario description>",
    "inputs": [
      { "name": "<param>", "label": "<Label>", "sampleValue": 100, "unit": "<unit>" }
    ],
    "steps": [
      { "stepIndex": 1, "label": "<Step label>", "calculation": "<Math step>", "result": "<Step result>" }
    ],
    "finalResult": { "label": "<Result Label>", "value": "<Formatted Value>" },
    "interpretation": "<Practical business interpretation of this result>"
  },
  "interpretResults": {
    "actionableGuidance": "<Actionable guidance based on result>"
  },
  "assumptionsAndLimitations": [
    "<Assumption 1>",
    "<Assumption 2>"
  ]`
      : contentType === 'generator'
      ? `"documentPurpose": "<Detailed business purpose of this generated template>",
  "inputFieldExplanations": [
    { "fieldName": "<field>", "label": "<Label>", "description": "<Description>", "required": true }
  ],
  "exportFormats": ["PDF", "Print", "Plain Text"],
  "sampleDocument": {
    "title": "<Sample Document Scenario>",
    "scenarioDescription": "<Scenario description>",
    "sampleInputFields": [{ "label": "<Label>", "value": "<Value>" }],
    "outputSummary": "<Summary of generated output>",
    "keyIncludedSections": ["<Section 1>", "<Section 2>", "<Section 3>"]
  },
  "practicalTips": [
    "<Drafting tip 1>",
    "<Drafting tip 2>"
  ],
  "complianceNotice": {
    "disclaimerText": "This template is provided for informational and reference purposes only and does not constitute formal legal counsel. Users should consult a qualified legal professional for jurisdiction-specific contractual enforcement.",
    "limitations": [
      "<Template limitation 1>"
    ]
  }`
      : contentType === 'developer_utility'
      ? `"technicalPurpose": "<Detailed engineering purpose of this utility>",
  "inputSpecification": {
    "format": "<Input format, e.g. Raw UTF-8 string>",
    "description": "<Description of input data constraints>"
  },
  "outputSpecification": {
    "format": "<Output format>",
    "description": "<Description of transformed output>"
  },
  "codeExample": {
    "title": "<Code Example Title>",
    "scenarioDescription": "<Transformation scenario>",
    "inputSnippet": "<Sample input>",
    "outputSnippet": "<Sample output>",
    "explanation": "<Explanation of transformation>"
  },
  "commonDiagnostics": [
    { "errorPattern": "<Common syntax error>", "likelyCause": "<Cause>", "remediationStep": "<Remedy>" }
  ],
  "securityAndPrivacy": {
    "executionEnvironment": "100% Client-Side Web Browser RAM",
    "dataPersistence": "Ephemeral in memory; zero browser storage retention",
    "networkIsolation": "Zero external network requests or telemetry emitted"
  },
  "technicalLimitations": [
    "<Technical boundary condition or browser memory limit>"
  ]`
      : `"gameObjective": "<Clear, concise game objective grounded in code>",
  "mechanics": [
    { "phase": "<Phase name>", "description": "<Description of trial>", "scoringImpact": "<Score impact>" }
  ],
  "controls": [
    { "action": "<User Action>", "keyOrGesture": "<Input key or button>" }
  ],
  "sessionStructure": "<Session structure, e.g. 60-second timed sprint>",
  "difficultyProgression": {
    "stagesOrLevels": "<How difficulty scales>",
    "adaptationTrigger": "<Trigger mechanism>"
  },
  "scoringMethodology": {
    "formulaDescription": "<Formula description>",
    "penalties": "<Penalties on errors>"
  },
  "skillsExercised": [
    { "skillName": "<Defensible Skill Name>", "description": "<Factual description>" }
  ],
  "educationalBackground": "<Factual historical or task background>",
  "gameplayTips": [
    { "tipTitle": "<Tip Title>", "explanation": "<Strategy explanation>" }
  ]`
  }
}

OUTPUT INSTRUCTION: Output ONLY the JSON object. Do not include markdown code fences or conversational text.`;

  return {
    systemPrompt: SYSTEM_PROMPT,
    userPrompt,
    expectedContentType: contentType,
    entityId,
  };
}

