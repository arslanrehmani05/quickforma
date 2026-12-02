import { describe, it, expect } from 'vitest';
import { hsaContributionLimit, HSA_LIMITS } from '../../src/utils/calculators/hsa';
import { rothContributionLimit, ROTH_YEAR_PARAMS } from '../../src/utils/calculators/rothIra';
import { optionExerciseTax, AMT_2027 } from '../../src/utils/calculators/optionTax';
import { calculateSelfEmploymentTax } from '../../src/utils/calculators/selfEmploymentTax';
import { bonusWithholding } from '../../src/utils/calculators/bonusWithholding';

/**
 * Tax year 2027, one block per tool. Reference values come from the primary documents and from hand calculation, never from the code under test:
 *  - IRS Rev. Proc. 2026-24 (HSA): self-only 4,500, family 9,000. The 1,000 catch-up at 55 is statutory (IRC 223(b)(3)).
 *  - IRS Notice 2026-66 (IRAs): contribution limit 7,500, catch-up 1,100, Roth AGI phase-out 158,000-173,000 single, 250,000-260,000 joint.
 *  - IRS Rev. Proc. 2026-35 section 3.11 (AMT): exemption 93,000 unmarried / 144,700 joint, phase-out from 515,950 / 1,031,900 at 50%, 28% above 252,500;
 *    Table 3 for the regular tax (bases printed there: 18,549 at 109,125, 60,349 at 264,550).
 *  - SSA: 2027 contribution and benefit base 192,300.
 */
describe('HSA 2027 (Rev. Proc. 2026-24)', () => {
  it('limits 4,500 self-only and 9,000 family; 55+ adds 1,000', () => {
    expect(hsaContributionLimit('self', false, 2027)).toBe(4500);
    expect(hsaContributionLimit('family', false, 2027)).toBe(9000);
    expect(hsaContributionLimit('self', true, 2027)).toBe(5500);
    expect(hsaContributionLimit('family', true, 2027)).toBe(10000);
  });
  it('2026 is unchanged', () => { expect(HSA_LIMITS[2026].self).toBe(4400); expect(HSA_LIMITS[2026].family).toBe(8750); });
});

describe('Roth IRA 2027 (Notice 2026-66)', () => {
  it('limit 7,500 and catch-up 1,100; phase-out starts 158,000 single and 250,000 joint', () => {
    expect(ROTH_YEAR_PARAMS[2027].limit).toBe(7500); expect(ROTH_YEAR_PARAMS[2027].catchUp).toBe(1100);
    expect(ROTH_YEAR_PARAMS[2027].start.single).toBe(158000); expect(ROTH_YEAR_PARAMS[2027].start.married_joint).toBe(250000);
  });
  it('single: full at 158,000, zero at 173,000, half (3,750) at the 165,500 midpoint', () => {
    expect(rothContributionLimit({ year: 2027, filingStatus: 'single', magi: 158000 }).limit).toBe(7500);
    expect(rothContributionLimit({ year: 2027, filingStatus: 'single', magi: 173000 }).limit).toBe(0);
    expect(rothContributionLimit({ year: 2027, filingStatus: 'single', magi: 165500 }).limit).toBeCloseTo(3750, 0);
  });
  it('joint: full at 250,000, zero at 260,000, half at 255,000', () => {
    expect(rothContributionLimit({ year: 2027, filingStatus: 'married_joint', magi: 250000 }).limit).toBe(7500);
    expect(rothContributionLimit({ year: 2027, filingStatus: 'married_joint', magi: 260000 }).limit).toBe(0);
    expect(rothContributionLimit({ year: 2027, filingStatus: 'married_joint', magi: 255000 }).limit).toBeCloseTo(3750, 0);
  });
  it('age 50+ adds 1,100 in 2027', () => { expect(rothContributionLimit({ year: 2027, age50OrOlder: true }).limit).toBe(8600); });
});

describe('Stock option exercise 2027 (Rev. Proc. 2026-35)', () => {
  it('constants', () => { expect(AMT_2027.exemption.single).toBe(93000); expect(AMT_2027.exemption.married).toBe(144700); expect(AMT_2027.rate28Threshold).toBe(252500); expect(AMT_2027.phaseOutStart.single).toBe(515950); });
  // single, other income 150,000, spread 200,000.
  // Regular tax without the spread: taxable 150,000 - 16,600 = 133,400; 18,549 + 24% x (133,400 - 109,125) = 18,549 + 5,826 = 24,375.
  it('ISO: AMTI 350,000, exemption 93,000, excess 257,000, TMT 26% x 252,500 + 28% x 4,500 = 66,910, AMT = 66,910 - 24,375 = 42,535', () => {
    const r = optionExerciseTax({ optionType: 'iso', filingStatus: 'single', otherOrdinaryIncome: 150000, spread: 200000, taxYear: 2027 });
    expect(r.regularTaxWithoutSpread).toBeCloseTo(24375, 2); expect(r.exemption).toBe(93000);
    expect(r.tentativeMinimumTax).toBeCloseTo(66910, 2); expect(r.amt).toBeCloseTo(42535, 2);
  });
  // NSO: taxable 350,000 - 16,600 = 333,400; 60,349 + 35% x (333,400 - 264,550) = 60,349 + 24,097.50 = 84,446.50; extra = 84,446.50 - 24,375 = 60,071.50
  it('NSO: extra ordinary tax 60,071.50', () => {
    const r = optionExerciseTax({ optionType: 'nso', filingStatus: 'single', otherOrdinaryIncome: 150000, spread: 200000, taxYear: 2027 });
    expect(r.extraTax).toBeCloseTo(60071.5, 2);
  });
  it('exemption phases out at 50 cents per dollar above 515,950 and is gone at 701,950', () => {
    expect(optionExerciseTax({ optionType: 'iso', filingStatus: 'single', otherOrdinaryIncome: 0, spread: 608950, taxYear: 2027 }).exemption).toBeCloseTo(93000 - 0.5 * (608950 - 515950), 2);
    expect(optionExerciseTax({ optionType: 'iso', filingStatus: 'single', otherOrdinaryIncome: 0, spread: 701950, taxYear: 2027 }).exemption).toBe(0);
  });
  it('2026 is unchanged', () => { expect(optionExerciseTax({ optionType: 'iso', filingStatus: 'single', otherOrdinaryIncome: 150000, spread: 200000 }).exemption).toBe(90100); });
});

describe('Self-employment tax 2027 (SSA wage base 192,300)', () => {
  // net 250,000: SE earnings 230,875; Social Security 12.4% x 192,300 = 23,845.20; Medicare 2.9% x 230,875 = 6,695.375; total 30,540.575; Additional Medicare 0.9% x 30,875 = 277.875
  it('net 250,000, no other wages', () => {
    const r = calculateSelfEmploymentTax({ netProfit: 250000, taxYear: 2027 });
    expect(r.socialSecurityTax).toBeCloseTo(23845.2, 2); expect(r.medicareTax).toBeCloseTo(6695.375, 3); expect(r.seTax).toBeCloseTo(30540.575, 3); expect(r.additionalMedicareTax).toBeCloseTo(277.875, 3);
  });
  it('2026 unchanged: 12.4% x 184,500 = 22,878.00', () => { expect(calculateSelfEmploymentTax({ netProfit: 250000, taxYear: 2026 }).socialSecurityTax).toBeCloseTo(22878, 2); });
});

describe('Bonus withholding 2027 (SSA wage base 192,300)', () => {
  it('15,000 bonus with 190,000 wages so far: only 2,300 is under the base, Social Security = 142.60', () => {
    expect(bonusWithholding({ bonus: 15000, ytdWages: 190000, taxYear: 2027 }).socialSecurity).toBeCloseTo(142.6, 2);
    expect(bonusWithholding({ bonus: 15000, ytdWages: 190000 }).socialSecurity).toBeCloseTo(0.062 * Math.max(0, 184500 - 190000), 2); // 2026: already above the base
  });
  it('rates are unchanged: 22% federal on 15,000 = 3,300', () => { expect(bonusWithholding({ bonus: 15000, taxYear: 2027 }).federal).toBeCloseTo(3300, 2); });
});
