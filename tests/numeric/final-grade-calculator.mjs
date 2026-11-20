// Weighted grade = sum(weight x score) / sum(weight). Default rows: 20%x90, 20%x85, 25%x78, 35%x92.
const g = (0.20 * 90 + 0.20 * 85 + 0.25 * 78 + 0.35 * 92);
export default { id: 'final-grade-calculator', tier: 'A1', sources: ['Weighted average of component scores by syllabus weight (standard course-grade formula). Default state only; the "grade needed" and what-if tabs were reviewed in the source (required = (target - earned) / remaining weight).'],
  cases: [{ name: 'default weighted course grade = 86.70', inputs: {}, expect: [{ near: 'PROJECTED FINAL COURSE GRADE', value: g, tol: 0.01 }] }] };
