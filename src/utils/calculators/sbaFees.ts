/**
 * SBA 7(a) upfront guaranty fee, fiscal year 2027 (loans approved October 1, 2026 through September 30, 2027).
 * Source: SBA Information Notice 5000-881797, "7(a) Fees Effective October 1, 2026 for Fiscal Year 2027" (published September 3, 2026):
 *   - tiers are set by the GROSS loan approval amount (guaranteed + unguaranteed portions);
 *   - the fee is a percentage of the GUARANTEED portion of the loan, not of the whole loan;
 *   - maturity over 12 months: loans of $150,000 or less 2%; $150,001 to $700,000 3%; $700,001 to $5,000,000 3.5% of the guaranteed portion up to and
 *     including $1,000,000 plus 3.75% of the guaranteed portion over $1,000,000; maturity of 12 months or less: 0.25% of the guaranteed portion.
 * Guaranteed portion: SBA guarantees "up to 85% of loans of $150,000 or less, and up to 75% of loans above $150,000" (sba.gov, 7(a) terms and conditions).
 * The calculator assumes the maximum guaranty percentage; the actual percentage is set per loan.
 * NOT MODELLED (unresolved): fee waivers/reductions (veteran SBA Express loans, manufacturers, other FY2027 relief), Export/Working Capital Pilot loans,
 * the 90-day combined-loan rule, and the lender-paid annual service fee (0.55% of the guaranteed balance, which lenders may not pass to the borrower).
 * The schedule changes every fiscal year: update it each October 1 (FY2027 notice expires after September 30, 2027).
 */
export const SBA_FEE_SCHEDULE_LABEL = 'FY2027 (loans approved Oct 1, 2026 to Sep 30, 2027), SBA Information Notice 5000-881797';
export const SBA_MAX_LOAN = 5_000_000;

export function guarantyPercent(loanAmount: number): number { return loanAmount <= 150_000 ? 0.85 : 0.75; }

export function sbaUpfrontFee(loanAmount: number, termYears: number, guaranteePct?: number): { fee: number; guaranteedPortion: number; ratePercentDescription: string } {
  const L = Math.max(0, Number(loanAmount) || 0);
  const guaranteed = L * (guaranteePct ?? guarantyPercent(L));
  if ((Number(termYears) || 0) <= 1) return { fee: guaranteed * 0.0025, guaranteedPortion: guaranteed, ratePercentDescription: '0.25% of the guaranteed portion (maturity 12 months or less)' };
  if (L <= 150_000) return { fee: guaranteed * 0.02, guaranteedPortion: guaranteed, ratePercentDescription: '2% of the guaranteed portion' };
  if (L <= 700_000) return { fee: guaranteed * 0.03, guaranteedPortion: guaranteed, ratePercentDescription: '3% of the guaranteed portion' };
  const firstMillion = Math.min(guaranteed, 1_000_000), above = Math.max(0, guaranteed - 1_000_000);
  return { fee: firstMillion * 0.035 + above * 0.0375, guaranteedPortion: guaranteed, ratePercentDescription: '3.5% of the guaranteed portion up to $1,000,000 plus 3.75% above' };
}
