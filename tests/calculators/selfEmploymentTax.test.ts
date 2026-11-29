// Schedule SE (2026) and Form 8959 Part II. Expected values are worked by hand from the IRS form lines (see the util header), and the headline $250,000 reference
// is reproduced by a SECOND, algebraically different route (15.3% below the wage base, 2.9% above it) that does not use the engine's two-rate formula.
import { describe, it, expect } from 'vitest';
import { calculateSelfEmploymentTax as se, SE_TAX_PARAMS } from '../../src/utils/calculators/selfEmploymentTax';

const BASE = 184500;
const r2 = (n: number) => Math.round(n * 100) / 100;

describe('Schedule SE, income below the Social Security wage base', () => {
  it('default example: net 29,500 -> SE earnings 27,243.25 -> tax 4,168.21725 (15.3% of SE earnings)', () => {
    const r = se({ netProfit: 29500 }); expect(r.seEarnings).toBeCloseTo(27243.25, 6); expect(r.seTax).toBeCloseTo(27243.25 * 0.153, 6); expect(r.seTax).toBeCloseTo(4168.21725, 5); expect(r.additionalMedicareTax).toBe(0); expect(r.deductibleHalf).toBeCloseTo(2084.108625, 5);
  });
  it('line 4c: SE earnings under $400 owe nothing; at $400 they owe tax', () => {
    expect(se({ netProfit: 433 }).seTax).toBe(0);          // 433 x 0.9235 = 399.88
    expect(se({ netProfit: 433.14 }).owes).toBe(true);     // 433.14 x 0.9235 = 400.0
    expect(se({ netProfit: 0 }).seTax).toBe(0); expect(se({ netProfit: -500 }).seTax).toBe(0);
  });
});

describe('Schedule SE, crossing and above the wage base (no other wages)', () => {
  it('net 200,000: SE earnings 184,700 exceed the base by 200 -> Social Security capped at 22,878; Medicare 2.9% of all = 5,356.30; total 28,234.30', () => {
    const r = se({ netProfit: 200000 }); expect(r.ssTaxableEarnings).toBe(BASE); expect(r.socialSecurityTax).toBeCloseTo(22878, 2); expect(r.medicareTax).toBeCloseTo(5356.3, 2); expect(r.seTax).toBeCloseTo(28234.3, 2);
  });
  it('exactly at the base: net = 184,500 / 0.9235 gives Social Security 22,878 and no excess', () => {
    const r = se({ netProfit: BASE / 0.9235 }); expect(r.socialSecurityTax).toBeCloseTo(22878, 4); expect(r.ssTaxableEarnings).toBeCloseTo(BASE, 6);
  });
  it('one dollar of SE earnings below and above the base moves tax by 15.3 and 2.9 cents', () => {
    const below = se({ netProfit: (BASE - 1) / 0.9235 }).seTax, at = se({ netProfit: BASE / 0.9235 }).seTax, above = se({ netProfit: (BASE + 1) / 0.9235 }).seTax;
    expect(at - below).toBeCloseTo(0.153, 6); expect(above - at).toBeCloseTo(0.029, 6);
  });
  it('REFERENCE net 250,000 = $29,573.375: reproduced independently (15.3% below the base + 2.9% above)', () => {
    const seEarnings = 250000 * 0.9235;                                   // 230,875
    const independent = 0.153 * BASE + 0.029 * (seEarnings - BASE);       // 28,228.50 + 1,344.875
    expect(independent).toBeCloseTo(29573.375, 6);
    expect(se({ netProfit: 250000 }).seTax).toBeCloseTo(independent, 6);
    // and the old tool's flat 15.3% on everything, which the correction replaces
    expect(0.153 * seEarnings).toBeCloseTo(35323.9, 1);
  });
  it('net 1,000,000: Social Security stays 22,878; Medicare 2.9% of 923,500 = 26,781.50; total 49,659.50', () => { expect(se({ netProfit: 1000000 }).seTax).toBeCloseTo(49659.5, 2); });
});

describe('Social Security wages from other employment use up the wage base first (Schedule SE lines 8a-9)', () => {
  it('W-2 Social Security wages 100,000 and net 100,000: line 9 = 84,500; Social Security 12.4% x 84,500 = 10,478; Medicare 2,678.15; total 13,156.15', () => {
    const r = se({ netProfit: 100000, otherSocialSecurityWages: 100000 }); expect(r.ssBaseRemaining).toBe(84500); expect(r.socialSecurityTax).toBeCloseTo(10478, 2); expect(r.medicareTax).toBeCloseTo(2678.15, 2); expect(r.seTax).toBeCloseTo(13156.15, 2);
  });
  it('W-2 wages at or above the base: no Social Security on SE earnings, Medicare still applies (net 50,000 -> 1,339.08)', () => {
    for (const w of [184500, 250000]) { const r = se({ netProfit: 50000, otherSocialSecurityWages: w }); expect(r.socialSecurityTax).toBe(0); expect(r.seTax).toBeCloseTo(0.029 * 50000 * 0.9235, 6); }
  });
  it('ignoring W-2 wages (the independent-cap shortcut) would overstate: same SE income, 100,000 W-2 wages', () => {
    const withWages = se({ netProfit: 100000, otherSocialSecurityWages: 100000 }).seTax, shortcut = se({ netProfit: 100000 }).seTax;
    expect(shortcut - withWages).toBeCloseTo(0.124 * (92350 - 84500), 2);   // 973.40 too much
  });
  it('W-2 wages shift the cap: net 250,000 with 100,000 W-2 wages -> Social Security on 84,500 only', () => {
    const r = se({ netProfit: 250000, otherSocialSecurityWages: 100000 }); expect(r.socialSecurityTax).toBeCloseTo(0.124 * 84500, 2); expect(r.seTax).toBeCloseTo(0.124 * 84500 + 0.029 * 230875, 3);
  });
});

describe('Medicare treatment: 2.9% uncapped, Additional Medicare Tax (Form 8959 Part II) separate and not deductible', () => {
  it('no other wages, net 250,000: additional = 0.9% x (230,875 - 200,000) = 277.875; excluded from the one-half deduction', () => {
    const r = se({ netProfit: 250000 }); expect(r.additionalMedicareTax).toBeCloseTo(277.875, 6); expect(r.deductibleHalf).toBeCloseTo(0.5 * 29573.375, 6);
  });
  it('the 200,000 threshold is reduced by Medicare wages: 150,000 wages -> threshold 50,000 -> 0.9% x (230,875 - 50,000) = 1,627.875', () => {
    expect(se({ netProfit: 250000, otherSocialSecurityWages: 150000 }).additionalMedicareTax).toBeCloseTo(1627.875, 6);
  });
  it('wages at or above 200,000: the whole SE amount is subject (0.9% x 230,875 = 2,077.875)', () => { expect(se({ netProfit: 250000, otherSocialSecurityWages: 250000 }).additionalMedicareTax).toBeCloseTo(2077.875, 6); });
  it('below the threshold there is none (net 100,000, no wages)', () => expect(se({ netProfit: 100000 }).additionalMedicareTax).toBe(0));
  it('explicit Medicare wages can differ from Social Security wages', () => {
    expect(se({ netProfit: 250000, otherSocialSecurityWages: 0, otherMedicareWages: 150000 }).additionalMedicareTax).toBeCloseTo(1627.875, 6);
  });
});

describe('parameters', () => {
  it('2026 constants match the Schedule SE form and Form 8959', () => { const p = SE_TAX_PARAMS[2026]; expect([p.ssWageBase, p.ssRate, p.medicareRate, p.earningsFactor, p.minimumSeEarnings, p.additionalMedicareRate, p.additionalMedicareThresholdSingle]).toEqual([184500, 0.124, 0.029, 0.9235, 400, 0.009, 200000]); });
  it('invalid inputs never produce NaN', () => { const r = se({ netProfit: NaN as any, otherSocialSecurityWages: NaN as any }); expect(Number.isNaN(r.seTax)).toBe(false); expect(r2(r.seTax)).toBe(0); });
});
