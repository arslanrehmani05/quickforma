import { BaseEntityContent } from './base.ts';

export interface GeneratorFieldRequirement {
  fieldName: string;
  label: string;
  description: string;
  required: boolean;
  formatOrValidationHint?: string;
}

export interface SampleGeneratedDocument {
  title: string;
  scenarioDescription: string;
  sampleInputFields: { label: string; value: string }[];
  outputSummary: string;
  keyIncludedSections: string[];
}

export interface DocumentComplianceNotice {
  /** Clear informational disclaimer that generated templates are informational references, not formal legal counsel */
  disclaimerText: string;
  /** Factual jurisdictional context (e.g. state-specific execution requirements) */
  jurisdictionGuidance?: string;
  /** Concrete limitations of templated generation */
  limitations: string[];
}

export interface GeneratorContent extends BaseEntityContent {
  entityKind: 'tool';
  contentType: 'generator';
  /** Generated output type and business purpose */
  documentPurpose: string;
  /** Detailed explanations of each input field and requirements */
  inputFieldExplanations: GeneratorFieldRequirement[];
  /** Supported export formats (e.g. PDF, Print, CSV, Plain Text, Markdown) */
  exportFormats: string[];
  /** Representative practical sample showing input mapping to output */
  sampleDocument: SampleGeneratedDocument;
  /** Practical drafting guidance and execution tips */
  practicalTips: string[];
  /** Honest compliance and legal notice */
  complianceNotice: DocumentComplianceNotice;
}
