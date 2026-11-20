// Standard US 4.0 scale: A+ = A = 4.0, A- 3.67, B+ 3.33, B 3.0 (common registrar convention). Semester GPA = sum(credits x points) / sum(credits).
const pts = { 'A': 4.0, 'B+': 3.33, 'A-': 3.67, 'B': 3.0 }; const rows = [[4, 'A'], [3, 'B+'], [4, 'A-'], [3, 'B']];
const gpa = rows.reduce((s, [c, g]) => s + c * pts[g], 0) / rows.reduce((s, [c]) => s + c, 0);
export default { id: 'gpa-calculator', tier: 'A1', sources: ['Weighted average of grade points by credit hours; 4.0-scale letter values as printed in the tool (A+ 4.0, A- 3.67 ...). Only the default semester is checked (typing into the course rows is not scripted here).'],
  cases: [{ name: 'default semester: (4x4.0 + 3x3.33 + 4x3.67 + 3x3.0) / 14', inputs: {}, expect: [], contains: [gpa.toFixed(2)] }] };
