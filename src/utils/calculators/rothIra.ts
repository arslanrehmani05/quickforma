/**
 * Roth IRA contribution limit (age, income phase-out, compensation).
 *
 * Primary sources:
 *  - 2026: IRS news release IR-2025-111 / Notice 2025-67: IRA limit $7,500; catch-up (age 50+) $1,100; Roth phase-out MAGI ranges
 *    $153,000-$168,000 (single, head of household), $242,000-$252,000 (married filing jointly). Married filing separately while living with the spouse: $0-$10,000 (statutory, not indexed).
 *  - 2025: IRS Publication 590-A (2025): $7,000, or $8,000 at age 50+ (catch-up $1,000); phase-out $150,000-$165,000 single/HoH, $236,000-$246,000 joint, $0-$10,000 married filing separately living together.
 *  - Method: Publication 590-A Worksheet 2-2 "Determining Your Reduced Roth IRA Contribution Limit":
 *      line 3 = MAGI - phase-out start; line 4 = range ($10,000 joint or MFS living with spouse, $15,000 all others); line 5 = line 3 / line 4 (rounded to at least three decimal places, capped at 1.000);
 *      line 6 = the lesser of the limit (with catch-up) or taxable compensation; line 7 = line 5 x line 6; line 8 = line 6 - line 7, rounded UP to the next $10, and if less than $200 then $200;
 *      line 10 = line 6 - contributions to other IRAs; line 11 = the lesser of line 8 or line 10. Above the top of the range no Roth contribution is allowed.
 * Not modelled: Roth conversions and recharacterisations, spousal IRAs, the saver's credit, MAGI calculation itself (the user enters their Roth MAGI).
 * Later years: the dollar limits are indexed each year; add a row to ROTH_YEAR_PARAMS when the IRS publishes it.
 */
export type RothYear = 2025 | 2026 | 2027;
export type RothFilingStatus = 'single' | 'married_joint' | 'married_separate_lived_together';

export const ROTH_YEAR_PARAMS: Record<RothYear, { limit: number; catchUp: number; start: Record<RothFilingStatus, number>; range: Record<RothFilingStatus, number>; source: string }> = {
  2025: { limit: 7000, catchUp: 1000, start: { single: 150000, married_joint: 236000, married_separate_lived_together: 0 }, range: { single: 15000, married_joint: 10000, married_separate_lived_together: 10000 }, source: 'IRS Publication 590-A (2025)' },
  2026: { limit: 7500, catchUp: 1100, start: { single: 153000, married_joint: 242000, married_separate_lived_together: 0 }, range: { single: 15000, married_joint: 10000, married_separate_lived_together: 10000 }, source: 'IRS IR-2025-111 / Notice 2025-67' },
  2027: { limit: 7500, catchUp: 1100, start: { single: 158000, married_joint: 250000, married_separate_lived_together: 0 }, range: { single: 15000, married_joint: 10000, married_separate_lived_together: 10000 }, source: 'IRS Notice 2026-66' },
};
export const SELECTABLE_ROTH_YEARS: readonly RothYear[] = [2026, 2027];
export const CURRENT_ROTH_YEAR: RothYear = 2026;

export interface RothLimitInputs {
  year?: RothYear;
  age50OrOlder?: boolean;
  filingStatus?: RothFilingStatus;
  /** Modified AGI for Roth IRA purposes. 0 or empty means "no income reduction". */
  magi?: number;
  /** Taxable compensation for the year. 0 or empty means "not limited by compensation". */
  taxableCompensation?: number;
  /** Contributions to other IRAs (traditional or Roth) this year. */
  otherIraContributions?: number;
}

export interface RothLimitResult { baseLimit: number; limit: number; phaseOutFraction: number; status: 'full' | 'reduced' | 'not_allowed'; limitedByCompensation: boolean; year: RothYear }

export function rothContributionLimit(i: RothLimitInputs = {}): RothLimitResult {
  const year = i.year ?? CURRENT_ROTH_YEAR; const P = ROTH_YEAR_PARAMS[year]; const fs = i.filingStatus ?? 'single';
  const baseLimit = P.limit + (i.age50OrOlder ? P.catchUp : 0);
  const comp = Math.max(0, Number(i.taxableCompensation) || 0);
  const magi = Math.max(0, Number(i.magi) || 0);
  const other = Math.max(0, Number(i.otherIraContributions) || 0);
  const line6 = comp > 0 ? Math.min(baseLimit, comp) : baseLimit;               // lesser of the limit or taxable compensation
  const limitedByCompensation = comp > 0 && comp < baseLimit;
  const start = P.start[fs], range = P.range[fs];
  let phaseOutFraction = 0; let line8 = line6; let status: RothLimitResult['status'] = 'full';
  if (magi >= start + range) { phaseOutFraction = 1; status = 'not_allowed'; line8 = 0; }
  else if (magi > start) {
    phaseOutFraction = Math.min(1, (magi - start) / range);                                  // worksheet line 5: "rounded to at least three decimal places" (full precision satisfies that)
    const reduced = Math.ceil((line6 - phaseOutFraction * line6) / 10 - 1e-9) * 10;         // round UP to the next $10 (epsilon guards floating-point noise)
    line8 = Math.max(reduced, 200); status = 'reduced';                                    // minimum $200 while inside the range
  }
  const line10 = Math.max(0, line6 - other);
  const limit = status === 'not_allowed' ? 0 : Math.min(line8, line10);
  return { baseLimit, limit, phaseOutFraction, status, limitedByCompensation, year };
}
