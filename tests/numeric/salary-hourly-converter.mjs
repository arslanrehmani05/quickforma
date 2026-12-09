// Yearly salary at 40 hours and 5 days a week, 52 weeks: hourly = salary / 2,080.
const c = (name, s) => ({ name, inputs: { 'Pay amount': s, 'Paid': 'Yearly', 'Hours per week': 40, 'Days per week': 5 }, expect: [{ near: 'Hourly', value: s / 2080, tol: 0.01 }] });
export default { id: 'salary-hourly-converter', tier: 'A1', sources: ['Standard conversion: annual / 2,080 hours (40 h x 52 weeks). Known answer: $52,000 = $25.00/h'],
  cases: [c('75,000 (default)', 75000), c('52,000 = 25.00', 52000), c('104,000 = 50.00', 104000), c('39,500', 39500), c('250,000', 250000),
    { name: '$30 an hour = $62,400 a year', inputs: { 'Pay amount': 30, 'Paid': 'Hourly', 'Hours per week': 40, 'Days per week': 5 }, expect: [{ near: 'Yearly', value: 62400, tol: 0.5 }] }] };
