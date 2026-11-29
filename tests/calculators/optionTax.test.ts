import { describe, it, expect } from 'vitest';
import { optionExerciseTax, regularTax2026, AMT_2026 } from '../../src/utils/calculators/optionTax';

describe('regularTax2026 (Rev. Proc. 2025-32 single table)', () => {
  it('133,900 taxable = 1,240 + 4,560 + 12,166 + 6,768', () => { expect(regularTax2026(133900, 'single')).toBeCloseTo(24734, 6); });
  it('zero and negative are zero', () => { expect(regularTax2026(0, 'single')).toBe(0); expect(regularTax2026(-5, 'single')).toBe(0); });
});

describe('ISO AMT 2026', () => {
  it('default example: 150,000 other income + 115,000 spread, single = 20,740', () => {
    // AMTI 265,000; exemption 90,100; excess 174,900; TMT 26% = 45,474; regular 24,734; AMT 20,740
    const r = optionExerciseTax({ optionType: 'iso', spread: 115000, otherOrdinaryIncome: 150000 });
    expect(r.amti).toBe(265000); expect(r.exemption).toBe(90100); expect(r.tentativeMinimumTax).toBeCloseTo(45474, 6); expect(r.amt).toBeCloseTo(20740, 6);
  });
  it('no AMT when regular tax exceeds tentative minimum tax', () => {
    // other 400,000 single, spread 10,000: AMTI 410,000, excess 319,900, TMT = 0.26*244,500 + 0.28*75,400 = 63,570 + 21,112 = 84,682; regular on 383,900 is above that
    const r = optionExerciseTax({ optionType: 'iso', spread: 10000, otherOrdinaryIncome: 400000 });
    expect(r.tentativeMinimumTax).toBeCloseTo(84682, 6); expect(r.amt).toBe(0);
  });
  it('28% break point: excess exactly 244,500 is all 26%', () => {
    // single, AMTI 334,600 -> exemption 90,100 -> excess 244,500 -> TMT 63,570
    const r = optionExerciseTax({ optionType: 'iso', spread: 334600, otherOrdinaryIncome: 0 });
    expect(r.tentativeMinimumTax).toBeCloseTo(63570, 6);
  });
  it('one dollar over the break point is taxed at 28%', () => {
    const r = optionExerciseTax({ optionType: 'iso', spread: 334601, otherOrdinaryIncome: 0 });
    expect(r.tentativeMinimumTax).toBeCloseTo(63570 + 0.28, 6);
  });
  it('exemption is unreduced at exactly 500,000 and reduced by 50 cents per dollar above', () => {
    expect(optionExerciseTax({ optionType: 'iso', spread: 500000, otherOrdinaryIncome: 0 }).exemption).toBe(90100);
    expect(optionExerciseTax({ optionType: 'iso', spread: 500100, otherOrdinaryIncome: 0 }).exemption).toBe(90050);
  });
  it('exemption fully phased out at 680,200 (single) and 1,280,400 (joint)', () => {
    expect(optionExerciseTax({ optionType: 'iso', spread: 680200, otherOrdinaryIncome: 0 }).exemption).toBe(0);
    expect(optionExerciseTax({ optionType: 'iso', spread: 800000, otherOrdinaryIncome: 0 }).exemption).toBe(0);
    expect(optionExerciseTax({ optionType: 'iso', spread: 1280400, otherOrdinaryIncome: 0, filingStatus: 'married' }).exemption).toBe(0);
    expect(optionExerciseTax({ optionType: 'iso', spread: 1000000, otherOrdinaryIncome: 0, filingStatus: 'married' }).exemption).toBe(140200);
  });
  it('joint exemption 140,200 applies (AMTI 300,000: excess 159,800, TMT 41,548, regular on 267,800 minus... other income 300,000)', () => {
    const r = optionExerciseTax({ optionType: 'iso', spread: 0, otherOrdinaryIncome: 300000, filingStatus: 'married' });
    expect(r.exemption).toBe(140200); expect(r.tentativeMinimumTax).toBeCloseTo(41548, 6); expect(r.amt).toBe(0);
  });
  it('zero spread, zero income gives zero', () => { expect(optionExerciseTax({ optionType: 'iso', spread: 0 }).amt).toBe(0); });
  it('invalid input is safe', () => { expect(optionExerciseTax({ optionType: 'iso', spread: NaN, otherOrdinaryIncome: NaN }).amt).toBe(0); });
  it('AMT parameters match Rev. Proc. 2025-32', () => { expect(AMT_2026.rate28Threshold).toBe(244500); expect(AMT_2026.exemption.married).toBe(140200); expect(AMT_2026.phaseOutRate).toBe(0.5); });
});

describe('NSO', () => {
  it('spread is ordinary income: incremental regular tax', () => {
    // other 150,000 (TI 133,900 -> 24,734) + 115,000 -> TI 248,900: 1,240+4,560+12,166+ 24%*(201,775-105,700=96,075)=23,058 + 32%*(248,900-201,775=47,125)=15,080 = 56,104; extra 31,370
    const r = optionExerciseTax({ optionType: 'nso', spread: 115000, otherOrdinaryIncome: 150000 });
    expect(r.regularTaxWithSpread).toBeCloseTo(56104, 6); expect(r.extraTax).toBeCloseTo(31370, 6);
  });
  it('no AMT is computed for NSOs', () => { expect(optionExerciseTax({ optionType: 'nso', spread: 1000, otherOrdinaryIncome: 100000 }).amt).toBe(0); });
});
