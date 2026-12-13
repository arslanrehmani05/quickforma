import { describe, it, expect } from 'vitest';
import { normalCdf, normalTwoTailedP, tCdf, tTwoTailedP, tCritical, zCritical, chiSquareP, chiSquareCritical, fP, fCritical, formatP } from '../../src/utils/math/distributions';

// Reference values are from standard statistical tables.
describe('normal distribution', () => {
  it('matches table values', () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 12);
    expect(normalCdf(1)).toBeCloseTo(0.8413447461, 9);
    expect(normalCdf(-1.96)).toBeCloseTo(0.0249978952, 9);
    expect(normalCdf(2.5758293035)).toBeCloseTo(0.995, 6);
    expect(normalTwoTailedP(1.96)).toBeCloseTo(0.0499957902, 8);
    expect(normalTwoTailedP(2.15)).toBeCloseTo(0.0315, 3);
    expect(zCritical(0.05)).toBeCloseTo(1.959964, 5);
    expect(zCritical(0.01)).toBeCloseTo(2.575829, 5);
  });
});

describe("Student's t distribution", () => {
  it('two-tailed 0.05 critical values match the t table', () => {
    const table: [number, number][] = [[1, 12.7062], [2, 4.3027], [5, 2.5706], [10, 2.2281], [24, 2.0639], [30, 2.0423], [60, 2.0003], [120, 1.9799]];
    for (const [df, v] of table) expect(tCritical(0.05, df), `df ${df}`).toBeCloseTo(v, 3);
  });
  it('two-tailed 0.01 critical values match the t table', () => {
    expect(tCritical(0.01, 10)).toBeCloseTo(3.1693, 3);
    expect(tCritical(0.01, 24)).toBeCloseTo(2.7969, 3);
  });
  it('p-values: the example t = 2.471 with 24 df, and symmetry', () => {
    expect(tTwoTailedP(2.0639, 24)).toBeCloseTo(0.05, 4);
    expect(tTwoTailedP(2.471, 24)).toBeCloseTo(0.0210, 3);
    expect(tCdf(0, 7)).toBeCloseTo(0.5, 12);
    expect(tCdf(-2, 9) + tCdf(2, 9)).toBeCloseTo(1, 12);
    // with huge df the t distribution approaches the normal
    expect(tTwoTailedP(1.96, 1e6)).toBeCloseTo(0.05, 4);
  });
});

describe('chi-square distribution', () => {
  it('0.05 critical values match the chi-square table, including above 10 df', () => {
    const table: [number, number][] = [[1, 3.8415], [2, 5.9915], [3, 7.8147], [4, 9.4877], [10, 18.307], [15, 24.9958], [20, 31.4104], [30, 43.773]];
    for (const [df, v] of table) expect(chiSquareCritical(0.05, df), `df ${df}`).toBeCloseTo(v, 3);
  });
  it('p-values', () => {
    expect(chiSquareP(2.9, 3)).toBeCloseTo(0.4070, 3);
    expect(chiSquareP(7.8147, 3)).toBeCloseTo(0.05, 4);
    expect(chiSquareP(0, 4)).toBe(1);
  });
});

describe('F distribution', () => {
  it('0.05 critical values match the F table', () => {
    expect(fCritical(0.05, 2, 12)).toBeCloseTo(3.8853, 3);
    expect(fCritical(0.05, 3, 20)).toBeCloseTo(3.0984, 3);
    expect(fCritical(0.05, 1, 10)).toBeCloseTo(4.9646, 3);
  });
  it('p-value for the ANOVA example F = 37.595 with 2 and 12 df is tiny', () => {
    expect(fP(37.595, 2, 12)).toBeLessThan(0.0001);
    expect(fP(3.8853, 2, 12)).toBeCloseTo(0.05, 4);
  });
});

describe('formatting', () => {
  it('shows very small p-values as < 0.0001', () => {
    expect(formatP(0.00001)).toBe('< 0.0001');
    expect(formatP(0.0316)).toBe('0.0316');
  });
});

import { normalQuantile, sigmaLevelFromDpmo, poissonPmf, poissonCdf, binomialPmf, binomialCdf } from '../../src/utils/math/distributions';

describe('normal quantile and sigma level', () => {
  it('inverts the normal CDF', () => {
    expect(normalQuantile(0.975)).toBeCloseTo(1.959964, 5);
    expect(normalQuantile(0.5)).toBeCloseTo(0, 10);
    expect(normalQuantile(0.001)).toBeCloseTo(-3.090232, 5);
  });
  it('sigma level matches the standard Six Sigma table (1.5 sigma shift) and is continuous between rows', () => {
    expect(sigmaLevelFromDpmo(3.4)).toBeCloseTo(6.0, 2);
    expect(sigmaLevelFromDpmo(233)).toBeCloseTo(5.0, 2);
    expect(sigmaLevelFromDpmo(6210)).toBeCloseTo(4.0, 2);
    expect(sigmaLevelFromDpmo(66807)).toBeCloseTo(3.0, 2);
    expect(sigmaLevelFromDpmo(308538)).toBeCloseTo(2.0, 2);
    expect(sigmaLevelFromDpmo(70)).toBeGreaterThan(5.2);
    expect(sigmaLevelFromDpmo(70)).toBeLessThan(5.4);
    expect(sigmaLevelFromDpmo(0)).toBe(Infinity);
  });
});

describe('Poisson distribution', () => {
  it('matches known values and is exact for large k and λ', () => {
    expect(poissonPmf(3, 4.5)).toBeCloseTo(0.1687, 4);
    expect(poissonCdf(3, 4.5)).toBeCloseTo(0.3423, 4);
    expect(poissonPmf(0, 2)).toBeCloseTo(Math.exp(-2), 12);
    expect(poissonCdf(25, 25)).toBeCloseTo(0.5529, 3);
    expect(poissonPmf(500, 500)).toBeCloseTo(0.017840, 5);
    expect(poissonCdf(1000, 500)).toBeCloseTo(1, 10);
    // cumulative equals the sum of the masses
    let s = 0; for (let k = 0; k <= 30; k++) s += poissonPmf(k, 12.5);
    expect(poissonCdf(30, 12.5)).toBeCloseTo(s, 10);
  });
});

describe('binomial distribution', () => {
  it('matches known values and works for large n', () => {
    expect(binomialPmf(10, 3, 0.5)).toBeCloseTo(0.1171875, 10);
    expect(binomialCdf(10, 3, 0.5)).toBeCloseTo(0.171875, 10);
    expect(binomialPmf(5, 0, 0.3)).toBeCloseTo(0.16807, 10);
    expect(binomialPmf(1000, 500, 0.5)).toBeCloseTo(0.025225, 5);
    expect(Number.isFinite(binomialPmf(5000, 2500, 0.5))).toBe(true);
    expect(binomialCdf(1000, 500, 0.5)).toBeCloseTo(0.5126, 3);
    let s = 0; for (let k = 0; k <= 40; k++) s += binomialPmf(100, k, 0.4);
    expect(binomialCdf(100, 40, 0.4)).toBeCloseTo(s, 10);
  });
});
