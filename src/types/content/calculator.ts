import { BaseEntityContent } from './base.ts';

export interface FormulaVariable {
  symbol: string;
  name: string;
  description: string;
  unit?: string;
}

export interface CalculatorFormula {
  /** Plain English equation, e.g. "Hourly Rate = (Annual Goal + Expenses) / Billable Hours" */
  equationText: string;
  /** Formal mathematical or LaTeX representation */
  latexExpression?: string;
  variables: FormulaVariable[];
}

export interface CalculationInputSample {
  name: string;
  label: string;
  sampleValue: number | string;
  unit?: string;
}

export interface CalculationStepExplanation {
  stepIndex: number;
  label: string;
  calculation: string;
  result: string;
}

export interface CalculatorWorkedExample {
  title: string;
  scenarioDescription: string;
  inputs: CalculationInputSample[];
  steps: CalculationStepExplanation[];
  finalResult: {
    label: string;
    value: string;
  };
  interpretation: string;
}

export interface ResultInterpretation {
  /** Realistic benchmark ranges where applicable */
  typicalIndustryRanges?: string;
  /** Contextual understanding of the metric */
  goodVsBadBenchmarks?: string;
  /** Concrete next steps based on the output */
  actionableGuidance: string;
}

export interface CalculatorContent extends BaseEntityContent {
  entityKind: 'tool';
  contentType: 'calculator';
  /** Practical purpose and primary use cases */
  purposeAndUseCases: string;
  /** Narrative explanation of calculation logic and principles */
  calculationMethodology: string;
  /** Formal formula when the calculation follows a closed-form equation */
  formula?: CalculatorFormula;
  /** Mandatory step-by-step worked example */
  workedExample: CalculatorWorkedExample;
  /** Contextual guidance for interpreting results */
  interpretResults: ResultInterpretation;
  /** Inherent calculation assumptions and domain boundary conditions */
  assumptionsAndLimitations: string[];
}
