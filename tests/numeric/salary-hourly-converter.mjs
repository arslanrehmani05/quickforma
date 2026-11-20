const c = (name, s) => ({ name, inputs: { 'Annual Salary': s }, expect: [{ near: 'Equivalent Hourly Rate', value: s / 2080, tol: 0.01 }] });
export default { id: 'salary-hourly-converter', tier: 'A1', sources: ['Standard conversion: annual / 2,080 hours (40 h x 52 weeks), as the page states. Known answer: $52,000 = $25.00/h'],
  cases: [c('75,000 (default)', 75000), c('52,000 = 25.00', 52000), c('104,000 = 50.00', 104000), c('39,500', 39500), c('250,000', 250000)] };
