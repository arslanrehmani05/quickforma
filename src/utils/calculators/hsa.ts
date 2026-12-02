/**
 * HSA annual contribution limit.
 * Primary source: IRS Rev. Proc. 2025-19 section 2.01(1) (read in full for this correction): calendar year 2026 limit $4,400 self-only coverage, $8,750 family coverage.
 * The $1,000 catch-up for an account holder aged 55 or older is set by statute (IRC 223(b)(3)) and is not indexed.
 * The previous calculator used $4,150 as the default and $8,300 as the maximum (the 2024 self-only and family limits; recorded here from the old code, not re-read at the source).
 * Not modelled: the last-month rule, partial-year eligibility, employer contributions counting toward the limit, spouse catch-up on a family plan, Medicare enrolment.
 */
export type HsaCoverage = 'self' | 'family';
export type HsaYear = 2024 | 2026 | 2027;
export const HSA_LIMITS: Record<HsaYear, { self: number; family: number; catchUp: number; source: string }> = {
  2024: { self: 4150, family: 8300, catchUp: 1000, source: 'previous calculator values (2024), not re-verified' },
  2026: { self: 4400, family: 8750, catchUp: 1000, source: 'IRS Rev. Proc. 2025-19 section 2.01(1)' },
  2027: { self: 4500, family: 9000, catchUp: 1000, source: 'IRS Rev. Proc. 2026-24 section 3.01(1); the 55+ catch-up is set by statute (IRC 223(b)(3)) and is not indexed' },
};
export const SELECTABLE_HSA_YEARS: readonly HsaYear[] = [2026, 2027];
export const CURRENT_HSA_YEAR: HsaYear = 2026;
export function hsaContributionLimit(coverage: HsaCoverage, age55OrOlder: boolean, year: HsaYear = CURRENT_HSA_YEAR): number {
  const p = HSA_LIMITS[year];
  return p[coverage] + (age55OrOlder ? p.catchUp : 0);
}
/** Upfront tax saved per year: income tax at the marginal rate, plus 7.65% FICA only when contributed through payroll (cafeteria plan). */
export function hsaAnnualTaxSavings(contribution: number, marginalPercent: number, viaPayroll: boolean): number {
  return Math.max(0, contribution) * ((Math.max(0, marginalPercent) + (viaPayroll ? 7.65 : 0)) / 100);
}
