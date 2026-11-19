import { BaseEntityContent } from './base.ts';

export interface TechnicalStandard {
  standardName: string; // e.g. "RFC 8259", "POSIX Chmod", "ISO 8601", "W3C CSS3"
  specificationUrl?: string;
  summary?: string;
}

export interface SpecificationDetail {
  format: string; // e.g. "Raw JSON string", "UTF-8 plaintext", "IPv4 CIDR"
  description: string;
  sampleSnippet?: string;
}

export interface DeveloperCodeExample {
  title: string;
  scenarioDescription: string;
  inputSnippet: string;
  outputSnippet: string;
  explanation: string;
}

export interface SyntaxErrorDiagnostic {
  errorPattern: string;
  likelyCause: string;
  remediationStep: string;
}

export interface DeveloperUtilityContent extends BaseEntityContent {
  entityKind: 'tool';
  contentType: 'developer_utility';
  /** Technical purpose and engineering utility */
  technicalPurpose: string;
  /** Specification of accepted input formats and constraints */
  inputSpecification: SpecificationDetail;
  /** Specification of produced output formats */
  outputSpecification: SpecificationDetail;
  /** Formal industry specification or standard when applicable */
  technicalStandard?: TechnicalStandard;
  /** Concrete transformation or parsing code example */
  codeExample: DeveloperCodeExample;
  /** Common syntax errors, parser exceptions, and diagnostic remedies */
  commonDiagnostics: SyntaxErrorDiagnostic[];
  /** Concrete, verified security and privacy posture */
  securityAndPrivacy: {
    executionEnvironment: string; // e.g. "100% Client-Side Web Browser RAM"
    dataPersistence: string; // e.g. "Ephemeral in memory; zero browser storage retention"
    networkIsolation: string; // e.g. "Zero external network requests or telemetry emitted"
  };
  /** Factual technical limitations (e.g. max payload size, precision bounds) */
  technicalLimitations: string[];
}
