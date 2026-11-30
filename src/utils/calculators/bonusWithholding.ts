/**
 * Withholding on a bonus (supplemental wages), tax year 2026.
 * Primary sources:
 *  - IRS Publication 15 (2026) "What's New": the supplemental wage withholding rate remains 22%, and is 37% for supplemental wages paid to an employee during the calendar year in excess of $1 million
 *    (mandatory flat rate on the excess). Read for this correction.
 *  - IRS Publication 15 (2026) / SSA: Social Security tax 6.2% up to the 2026 wage base $184,500; Medicare 1.45% with no limit.
 *  - IRS Form 8959 instructions (read earlier in this audit): employers withhold Additional Medicare Tax 0.9% on wages above $200,000 in the calendar year, regardless of filing status.
 * The previous calculator applied 6.2% to any bonus (no wage-base cap), never used 37%, and never withheld Additional Medicare Tax.
 * Not modelled: the aggregate (non-flat) withholding method, W-4 effects, state rules beyond the entered flat rate, pre-tax deductions, and final tax liability (withholding is not the tax owed).
 */
export const BONUS_2026 = { supplementalRate: 0.22, highSupplementalRate: 0.37, highSupplementalThreshold: 1_000_000, ssRate: 0.062, ssWageBase: 184_500, medicareRate: 0.0145, addlMedicareRate: 0.009, addlMedicareThreshold: 200_000 };

/** 2027: only the Social Security wage base changes (SSA, announced October 14, 2026: 192,300); the 22%/37% supplemental rates, the 1,000,000 threshold, 7.65% FICA rates and the 0.9% Additional Medicare threshold are statutory or unchanged. */
export const BONUS_2027 = { ...BONUS_2026, ssWageBase: 192_300 };
export type BonusYear = 2026 | 2027;
export const SELECTABLE_BONUS_YEARS: readonly BonusYear[] = [2026, 2027];

export interface BonusInputs { taxYear?: BonusYear; bonus: number; stateRatePercent?: number; /** All wages paid so far this year, before this bonus (drives the Social Security cap and Additional Medicare). */ ytdWages?: number; /** Supplemental wages (earlier bonuses etc.) already paid this year (drives the $1 million rule). */ ytdSupplemental?: number }
export interface BonusResult { federal22: number; federal37: number; federal: number; socialSecurity: number; medicare: number; additionalMedicare: number; state: number; total: number; net: number; effectiveRatePercent: number }

export function bonusWithholding(i: BonusInputs): BonusResult {
  const C = i.taxYear === 2027 ? BONUS_2027 : BONUS_2026; const bonus = Math.max(0, Number(i.bonus) || 0); const ytd = Math.max(0, Number(i.ytdWages) || 0); const ytdSupp = Math.max(0, Number(i.ytdSupplemental) || 0);
  const state = bonus * (Math.max(0, Number(i.stateRatePercent) || 0) / 100);
  const highPortion = Math.max(0, Math.min(bonus, ytdSupp + bonus - C.highSupplementalThreshold));
  const lowPortion = bonus - highPortion;
  const ssRoom = Math.max(0, C.ssWageBase - ytd);
  const socialSecurity = Math.min(bonus, ssRoom) * C.ssRate;
  const medicare = bonus * C.medicareRate;
  const additionalMedicare = (Math.max(0, ytd + bonus - C.addlMedicareThreshold) - Math.max(0, ytd - C.addlMedicareThreshold)) * C.addlMedicareRate;
  const federal22 = lowPortion * C.supplementalRate; const federal37 = highPortion * C.highSupplementalRate;
  const federal = federal22 + federal37;
  const total = federal + socialSecurity + medicare + additionalMedicare + state;
  return { federal22, federal37, federal, socialSecurity, medicare, additionalMedicare, state, total, net: bonus - total, effectiveRatePercent: bonus > 0 ? (total / bonus) * 100 : 0 };
}
