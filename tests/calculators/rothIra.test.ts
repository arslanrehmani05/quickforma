// Roth IRA contribution limit. Expected values are worked BY HAND from IRS Publication 590-A Worksheet 2-2 (lines 3-11) using the 2026 / 2025 figures
// (2026: IRS IR-2025-111 / Notice 2025-67; 2025: Publication 590-A 2025).
import { describe, it, expect } from 'vitest';
import { rothContributionLimit as lim, ROTH_YEAR_PARAMS } from '../../src/utils/calculators/rothIra';

describe('2026 limits and catch-up', () => {
  it('parameters match the IRS release', () => { const p = ROTH_YEAR_PARAMS[2026]; expect([p.limit, p.catchUp, p.start.single, p.start.married_joint, p.range.single, p.range.married_joint]).toEqual([7500, 1100, 153000, 242000, 15000, 10000]); });
  it('under 50: 7,500; age 50 or older: 7,500 + 1,100 = 8,600 (the old tool capped at 8,000)', () => { expect(lim({}).limit).toBe(7500); expect(lim({ age50OrOlder: true }).limit).toBe(8600); });
  it('8,600 is accepted (the old hard cap of 8,000 rejected 8,001 to 8,600)', () => expect(lim({ age50OrOlder: true, magi: 100000 }).limit).toBeGreaterThan(8000));
});

describe('phase-out, single (start 153,000, range 15,000) - Worksheet 2-2', () => {
  it('at or below the start: full limit (MAGI must be MORE than the start to reduce)', () => { expect(lim({ magi: 153000 }).limit).toBe(7500); expect(lim({ magi: 100000 }).status).toBe('full'); });
  it('MAGI 160,500: line 5 = 7,500/15,000 = 0.5; line 7 = 3,750; line 8 = 3,750', () => { const r = lim({ magi: 160500 }); expect(r.phaseOutFraction).toBeCloseTo(0.5, 10); expect(r.limit).toBe(3750); expect(r.status).toBe('reduced'); });
  it('MAGI 165,000: fraction 0.8; line 7 = 6,000; limit 1,500', () => expect(lim({ magi: 165000 }).limit).toBe(1500));
  it('rounding UP to the next $10: MAGI 155,001 -> fraction 0.13340; line 7 = 1,000.5; 7,500 - 1,000.5 = 6,499.5 -> 6,500', () => expect(lim({ magi: 155001 }).limit).toBe(6500));
  it('exact multiples stay put: MAGI 154,500 -> fraction 0.1 -> 6,750', () => expect(lim({ magi: 154500 }).limit).toBe(6750));
  it('the $200 minimum applies while inside the range: MAGI 167,900 -> 50 -> 200; 167,999 -> 200', () => { expect(lim({ magi: 167900 }).limit).toBe(200); expect(lim({ magi: 167999 }).limit).toBe(200); });
  it('at or above the top (168,000): no Roth contribution', () => { expect(lim({ magi: 168000 }).limit).toBe(0); expect(lim({ magi: 168000 }).status).toBe('not_allowed'); expect(lim({ magi: 500000 }).limit).toBe(0); });
  it('catch-up scales with the phase-out: age 50+, MAGI 160,500 -> 8,600 x 0.5 = 4,300', () => expect(lim({ magi: 160500, age50OrOlder: true }).limit).toBe(4300));
});

describe('phase-out, married filing jointly (start 242,000, range 10,000)', () => {
  it('MAGI 247,000 -> 0.5 -> 3,750; 252,000 -> 0', () => { expect(lim({ filingStatus: 'married_joint', magi: 247000 }).limit).toBe(3750); expect(lim({ filingStatus: 'married_joint', magi: 252000 }).limit).toBe(0); });
  it('242,000 or less: full', () => expect(lim({ filingStatus: 'married_joint', magi: 242000 }).limit).toBe(7500));
  it('the 153,000 single start does not apply to joint filers', () => expect(lim({ filingStatus: 'married_joint', magi: 200000 }).limit).toBe(7500));
});

describe('married filing separately while living with the spouse (start 0, range 10,000)', () => {
  it('MAGI 5,000 -> 0.5 -> 3,750; 10,000 or more -> 0; 1 dollar of income already reduces it (7,499.25 -> 7,500 after rounding up)', () => {
    const f = 'married_separate_lived_together' as const; expect(lim({ filingStatus: f, magi: 5000 }).limit).toBe(3750); expect(lim({ filingStatus: f, magi: 10000 }).limit).toBe(0); expect(lim({ filingStatus: f, magi: 1 }).limit).toBe(7500);
  });
});

describe('compensation and other IRAs (worksheet lines 6, 9-11)', () => {
  it('taxable compensation below the limit caps it: 5,000 earned -> 5,000', () => { const r = lim({ taxableCompensation: 5000 }); expect(r.limit).toBe(5000); expect(r.limitedByCompensation).toBe(true); });
  it('compensation above the limit changes nothing', () => expect(lim({ taxableCompensation: 90000 }).limit).toBe(7500));
  it('contributions to other IRAs reduce it: 7,500 - 3,000 = 4,500', () => expect(lim({ otherIraContributions: 3000 }).limit).toBe(4500));
  it('line 11 takes the lesser of the phase-out result and (line 6 - other IRAs)', () => expect(lim({ magi: 160500, otherIraContributions: 5000 }).limit).toBe(2500));
  it('other IRA contributions never make it negative', () => expect(lim({ otherIraContributions: 99999 }).limit).toBe(0));
});

describe('2025 is preserved (Publication 590-A 2025)', () => {
  it('7,000 / 8,000 with age 50+; single phase-out 150,000-165,000; joint 236,000-246,000', () => {
    expect(lim({ year: 2025 }).limit).toBe(7000); expect(lim({ year: 2025, age50OrOlder: true }).limit).toBe(8000);
    expect(lim({ year: 2025, magi: 157500 }).limit).toBe(3500); expect(lim({ year: 2025, magi: 165000 }).limit).toBe(0);
    expect(lim({ year: 2025, filingStatus: 'married_joint', magi: 241000 }).limit).toBe(3500); expect(lim({ year: 2025, filingStatus: 'married_joint', magi: 246000 }).limit).toBe(0);
  });
  it('invalid inputs never produce NaN', () => { const r = lim({ magi: NaN as any, taxableCompensation: NaN as any, otherIraContributions: NaN as any }); expect(r.limit).toBe(7500); });
});
