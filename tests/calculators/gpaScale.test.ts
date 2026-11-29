import { describe, it, expect } from 'vitest';
import { convertGpaScale } from '../../src/utils/calculators/gpaScale';

describe('convertGpaScale', () => {
  it('correctly maps a 3.0 GPA to a US grade B (83-86%) rather than linear 75%', () => {
    const result = convertGpaScale({ gpa: 3.0, scale: 4.0 });

    expect(result.isValid).toBe(true);
    expect(result.unweightedGpa4_0).toBe(3.0);
    expect(result.letterGrade).toBe('B');
    expect(result.percentageRange).toBe('83% – 86%');
    expect(result.proportionalPercentage).toBe(75.0);
    expect(result.scale4_33).toBe(3.0); // B is 3.0 on the 4.33 scale too (was 3.25 with the proportional bug)
    expect(result.scale5_0).toBe(3.75);
  });

  it('correctly maps 4.0 max endpoint on 4.0 scale', () => {
    const result = convertGpaScale({ gpa: 4.0, scale: 4.0 });

    expect(result.isValid).toBe(true);
    expect(result.unweightedGpa4_0).toBe(4.0);
    expect(result.letterGrade).toBe('A+ / A');
    expect(result.percentageRange).toBe('97% – 100%');
    expect(result.proportionalPercentage).toBe(100);
  });

  it('correctly maps 2.0 GPA to grade C (73-76%)', () => {
    const result = convertGpaScale({ gpa: 2.0, scale: 4.0 });

    expect(result.isValid).toBe(true);
    expect(result.letterGrade).toBe('C');
    expect(result.percentageRange).toBe('73% – 76%');
    // Note: Proportional is 50%, which in US school grading would be failing,
    // demonstrating why academic grade equivalency is essential over raw arithmetic ratio.
    expect(result.proportionalPercentage).toBe(50.0);
  });

  it('correctly maps 0.0 GPA to failing grade F', () => {
    const result = convertGpaScale({ gpa: 0.0, scale: 4.0 });

    expect(result.isValid).toBe(true);
    expect(result.unweightedGpa4_0).toBe(0.0);
    expect(result.letterGrade).toBe('F');
    expect(result.percentageRange).toBe('Below 65%');
  });

  it('normalizes 4.33 scale where 4.33 maps to unweighted 4.0', () => {
    const result = convertGpaScale({ gpa: 4.33, scale: 4.33 });

    expect(result.isValid).toBe(true);
    expect(result.unweightedGpa4_0).toBe(4.0);
    expect(result.letterGrade).toBe('A+ / A');
  });

  it('unweights 5.0 weighted scale (AP/IB) back to 4.0 baseline', () => {
    // A 3.75 on a 5.0 scale corresponds to (3.75 / 5.0) * 4.0 = 3.0 unweighted
    const result = convertGpaScale({ gpa: 3.75, scale: 5.0 });

    expect(result.isValid).toBe(true);
    expect(result.unweightedGpa4_0).toBe(3.0);
    expect(result.letterGrade).toBe('B');
    expect(result.notes.some(n => n.includes('5.0 scales'))).toBe(true);
  });

  it('clamps values that exceed the scale maximum', () => {
    const result = convertGpaScale({ gpa: 4.8, scale: 4.0 });

    expect(result.isValid).toBe(true);
    expect(result.unweightedGpa4_0).toBe(4.0);
    expect(result.proportionalPercentage).toBe(100);
  });

  it('rejects negative GPA values', () => {
    const result = convertGpaScale({ gpa: -1.5, scale: 4.0 });

    expect(result.isValid).toBe(false);
    expect(result.errorMessage).toContain('non-negative');
  });

  // ---- 4.0 <-> 4.33 (Stage 90-100 correction). Letter-grade points on the common 4.33 scale: A+ 4.33, A 4.0, A- 3.67, B+ 3.33, B 3.0, B- 2.67 ...
  // which equal the 4.0-scale points for every grade except A+ (registrar pages checked 2026-11-21: Arizona State, University of Iowa and Acadia list A+ = 4.33; Nebraska and Illinois list A+ = 4.00; all list A 4.00, A- 3.67, B+ 3.33, B 3.00). ----
  describe('4.0 and 4.33 scales share the same points below A+', () => {
    const POINTS = [4.0, 3.67, 3.33, 3.0, 2.67, 2.33, 2.0, 1.67, 1.33, 1.0, 0.67, 0.0];
    for (const g of POINTS) {
      it(`GPA ${g} converts unchanged between the 4.0 and 4.33 scales`, () => {
        expect(convertGpaScale({ gpa: g, scale: 4.0 }).scale4_33).toBe(g);
        expect(convertGpaScale({ gpa: g, scale: 4.33 }).unweightedGpa4_0).toBe(g);
        expect(convertGpaScale({ gpa: g, scale: 4.33 }).scale4_33).toBe(g);
      });
    }
    it('an A- average (3.67) stays an A- (it used to appear as 3.97 on the 4.33 scale and 3.38 going the other way)', () => {
      expect(convertGpaScale({ gpa: 3.67, scale: 4.0 }).scale4_33).toBe(3.67);
      const back = convertGpaScale({ gpa: 3.67, scale: 4.33 }); expect(back.unweightedGpa4_0).toBe(3.67); expect(back.letterGrade).toBe('A-');
    });
    it('values above 4.0 on the 4.33 scale cap at 4.0 unweighted (A+ = A on the 4.0 scale)', () => {
      expect(convertGpaScale({ gpa: 4.33, scale: 4.33 }).unweightedGpa4_0).toBe(4.0); expect(convertGpaScale({ gpa: 4.2, scale: 4.33 }).unweightedGpa4_0).toBe(4.0);
    });
    it('the 5.0 figure for a 4.0-scale average is the documented proportional approximation (3.0 -> 3.75)', () => { expect(convertGpaScale({ gpa: 3.0, scale: 4.0 }).scale5_0).toBe(3.75); });
    it('the notes tell the user that A+ and weighting cannot be recovered from an average', () => { expect(convertGpaScale({ gpa: 3.5, scale: 4.0 }).notes.some((n) => n.includes('cannot show how many A+'))).toBe(true); });
  });
});
