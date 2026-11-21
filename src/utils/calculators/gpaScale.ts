/**
 * GPA Scale Conversion Engine
 * 
 * Implements defensible conversions between US academic grading scales:
 * 1. Arithmetic Scale Normalization: Proportional mathematical ratio across bounds.
 * 2. Academic Grade Equivalency: Standard US College Board / High School Letter Grade
 *    and non-linear percentage curve mapping (distinguishing a 3.0 B [83-86%] from linear 75%).
 * 3. Handles 4.0 (Standard Unweighted), 4.33 (A+ Scale), and 5.0 (Weighted Honors/AP) scales.
 */

export type GpaScaleType = 4.0 | 4.33 | 5.0;

export interface GpaScaleInputs {
  gpa: number;
  scale: GpaScaleType;
}

export interface GpaScaleOutputs {
  unweightedGpa4_0: number;
  scale4_33: number;
  scale5_0: number;
  letterGrade: string;
  percentageRange: string;
  proportionalPercentage: number;
  academicClassification: string;
  notes: string[];
  isValid: boolean;
  errorMessage?: string;
}

interface GradeThreshold {
  minGpa4: number;
  letter: string;
  pctRange: string;
  classification: string;
}

const US_GRADE_TABLE: GradeThreshold[] = [
  { minGpa4: 3.95, letter: 'A+ / A', pctRange: '97% – 100%', classification: 'Highest Honors / Outstanding' },
  { minGpa4: 3.85, letter: 'A', pctRange: '93% – 96%', classification: 'Excellent / Superior' },
  { minGpa4: 3.65, letter: 'A-', pctRange: '90% – 92%', classification: 'Very Good' },
  { minGpa4: 3.25, letter: 'B+', pctRange: '87% – 89%', classification: 'Good / Above Average' },
  { minGpa4: 2.95, letter: 'B', pctRange: '83% – 86%', classification: 'Competent / Average' },
  { minGpa4: 2.65, letter: 'B-', pctRange: '80% – 82%', classification: 'Below Average / Solid Pass' },
  { minGpa4: 2.25, letter: 'C+', pctRange: '77% – 79%', classification: 'Fair / Satisfactory' },
  { minGpa4: 1.95, letter: 'C', pctRange: '73% – 76%', classification: 'Passing / Minimum Major Standard' },
  { minGpa4: 1.65, letter: 'C-', pctRange: '70% – 72%', classification: 'Marginal Pass' },
  { minGpa4: 1.25, letter: 'D+', pctRange: '67% – 69%', classification: 'Poor / Conditional Credit' },
  { minGpa4: 0.95, letter: 'D', pctRange: '65% – 66%', classification: 'Barely Passing' },
  { minGpa4: 0.0, letter: 'F', pctRange: 'Below 65%', classification: 'Failing / No Credit' }
];

export function convertGpaScale(inputs: GpaScaleInputs): GpaScaleOutputs {
  const rawGpa = Number(inputs.gpa);
  const scale = inputs.scale;

  if (isNaN(rawGpa) || rawGpa < 0) {
    return {
      unweightedGpa4_0: 0,
      scale4_33: 0,
      scale5_0: 0,
      letterGrade: 'N/A',
      percentageRange: 'N/A',
      proportionalPercentage: 0,
      academicClassification: 'Invalid input',
      notes: ['GPA cannot be negative or non-numeric.'],
      isValid: false,
      errorMessage: 'GPA must be a non-negative number.'
    };
  }

  // Clamp raw GPA to scale ceiling to prevent misleading inflated numbers
  const clampedGpa = Math.min(rawGpa, scale);

  // Derive unweighted 4.0 baseline
  let unweighted4_0 = clampedGpa;
  if (scale === 4.33) {
    // On the 4.33 scale the letter grades carry the SAME points as on the 4.0 scale (A 4.0, A- 3.67, B+ 3.33, B 3.0 ...);
    // only A+ differs (4.33 here, 4.0 on the 4.0 scale). So a GPA up to 4.0 is unchanged and anything above caps at 4.0.
    // (The previous proportional rescaling x4.0/4.33 turned a 3.67 A- average into 3.38.)
    unweighted4_0 = Math.min(4.0, clampedGpa);
  } else if (scale === 5.0) {
    // 5.0 represents a weighted high school scale (AP/IB/Honors +1.0 bump).
    // Proportional normalization maps 5.0 -> 4.0 unweighted baseline.
    unweighted4_0 = (clampedGpa / 5.0) * 4.0;
  }

  unweighted4_0 = Math.round(unweighted4_0 * 100) / 100;

  // Find letter grade and percentage range from academic curve table
  const matchedGrade = US_GRADE_TABLE.find(entry => unweighted4_0 >= entry.minGpa4) || US_GRADE_TABLE[US_GRADE_TABLE.length - 1];

  // Conversions. 4.0 <-> 4.33: identity (an A- average is 3.67 on both; an A+ bonus cannot be inferred from an average, so a 4.0 average stays 4.0).
  // The 5.0 weighted scale is an APPROXIMATION by proportion (weighting depends on which courses were honors/AP, which an average cannot reveal).
  const ratio = clampedGpa / scale;
  const scale4_33 = scale === 5.0 ? unweighted4_0 : Math.round(clampedGpa * 100) / 100;
  const scale5_0 = scale === 5.0 ? Math.round(clampedGpa * 100) / 100 : Math.round((unweighted4_0 / 4.0) * 5.0 * 100) / 100;
  const proportionalPercentage = Math.round(ratio * 100 * 10) / 10;

  const notes: string[] = [
    'Academic grade equivalency (letter grade and percentage range) is based on the standard US College Board non-linear grading curve.',
    'Note: US universities and credential evaluators (such as WES) evaluate international transcripts on a course-by-course credit basis rather than a single aggregate conversion formula.'
  ];

  if (scale === 4.33) {
    notes.push('On the 4.33 scale only an A+ (4.33) differs from the 4.0 scale; every other letter grade has the same points, so GPAs up to 4.0 convert unchanged and the unweighted 4.0 value is capped at 4.0.');
  }
  if (scale !== 5.0) {
    notes.push('A 4.0 or 4.33 average cannot show how many A+ grades it contains or which courses were weighted, so the 4.33 and 5.0 figures are conversions of the average, not recalculations from your transcript.');
  }
  if (scale === 5.0) {
    notes.push('5.0 scales in US secondary schools reflect weighted course difficulty (Honors/AP). Unweighted college admissions recalculations generally unweight grades back to a 4.0 baseline.');
  }

  return {
    unweightedGpa4_0: unweighted4_0,
    scale4_33,
    scale5_0,
    letterGrade: matchedGrade.letter,
    percentageRange: matchedGrade.pctRange,
    proportionalPercentage,
    academicClassification: matchedGrade.classification,
    notes,
    isValid: true
  };
}
