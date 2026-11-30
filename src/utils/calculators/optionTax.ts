import { TAX_PARAMS, type FilingStatus, type TaxBracket } from './payrollTax';

/**
 * Federal tax on exercising employee stock options, tax year 2026.
 *
 * Primary sources:
 *  - IRS Rev. Proc. 2025-32 (2026 inflation adjustments): AMT exemption $90,100 (single, head of household) / $140,200 (joint); the exemption phases out at 50 cents per dollar of AMTI above
 *    $500,000 (single, HoH) / $1,000,000 (joint); the 28% rate applies to the taxable excess above $244,500; regular brackets and standard deductions as in payrollTax.ts.
 *  - IRS Instructions for Form 6251 (2025): the standard deduction is NOT allowed for AMT (line 2a adds it back); the bargain element of an incentive stock option (fair market value minus exercise price at exercise,
 *    when the shares are transferable or no longer subject to a substantial risk of forfeiture) is an AMT adjustment (line 2i); tentative minimum tax = 26% of the taxable excess up to the break point and 28% above it
 *    (the form subtracts a fixed amount, which is algebraically the same as 26% below and 28% above); AMT = tentative minimum tax minus regular tax, never below zero.
 *    2025 figures read there for reference: exemption $88,100 / $137,000, phase-out from $626,350 / $1,252,700 at 25%, 28% above $239,100. 2025 is not computed here (the 2026 rules changed the phase-out).
 *
 * Model (deliberately narrow): all other income is ordinary income taxed with the standard deduction; no capital-gain preferential rates in the AMT computation (Form 6251 Part III), no AMT credit carry-forward,
 * no itemised-deduction add-backs, no state tax, and no FICA on a non-qualified option spread.
 */
export interface AmtParams { exemption: Record<FilingStatus, number>; phaseOutStart: Record<FilingStatus, number>; phaseOutRate: number; rate28Threshold: number; source: string }
export const AMT_2026: AmtParams = {
  exemption: { single: 90100, head_of_household: 90100, married: 140200 },
  phaseOutStart: { single: 500000, head_of_household: 500000, married: 1000000 },
  phaseOutRate: 0.5,
  rate28Threshold: 244500,
  source: 'IRS Rev. Proc. 2025-32',
};

/** 2027 (IRS Rev. Proc. 2026-35 section 3.11): exemption 144,700 joint / 93,000 unmarried (including head of household), phased out at 50 cents per dollar above 1,031,900 / 515,950; the 28% rate applies above 252,500 of taxable excess. */
export const AMT_2027: AmtParams = {
  exemption: { single: 93000, head_of_household: 93000, married: 144700 },
  phaseOutStart: { single: 515950, head_of_household: 515950, married: 1031900 },
  phaseOutRate: 0.5,
  rate28Threshold: 252500,
  source: 'IRS Rev. Proc. 2026-35',
};
export type OptionTaxYear = 2026 | 2027;
export const SELECTABLE_OPTION_TAX_YEARS: readonly OptionTaxYear[] = [2026, 2027];
const AMT_BY_YEAR: Record<OptionTaxYear, AmtParams> = { 2026: AMT_2026, 2027: AMT_2027 };

export function regularTax(taxableIncome: number, filingStatus: FilingStatus, year: OptionTaxYear = 2026): number {
  const brackets: TaxBracket[] = TAX_PARAMS[year].brackets[filingStatus];
  let tax = 0, lower = 0; const income = Math.max(0, Number(taxableIncome) || 0);
  for (const b of brackets) { if (income > lower) tax += (Math.min(income, b.upTo) - lower) * b.rate; lower = b.upTo; if (income <= b.upTo) break; }
  return tax;
}
export const regularTax2026 = (taxableIncome: number, filingStatus: FilingStatus): number => regularTax(taxableIncome, filingStatus, 2026);

export interface OptionTaxInputs { taxYear?: OptionTaxYear; filingStatus?: FilingStatus; /** All other ordinary income (wages etc.), before the standard deduction, excluding the option spread. */ otherOrdinaryIncome?: number; /** Bargain element: (FMV - strike) x shares. */ spread: number; optionType: 'iso' | 'nso' }
export interface OptionTaxResult { optionType: 'iso' | 'nso'; spread: number; regularTaxWithoutSpread: number; regularTaxWithSpread: number; amti: number; exemption: number; tentativeMinimumTax: number; amt: number; extraTax: number; label: string }

export function optionExerciseTax(i: OptionTaxInputs): OptionTaxResult {
  const year = i.taxYear ?? 2026; const fs = i.filingStatus ?? 'single'; const P = AMT_BY_YEAR[year]; const std = TAX_PARAMS[year].deduction[fs];
  const other = Math.max(0, Number(i.otherOrdinaryIncome) || 0); const spread = Math.max(0, Number(i.spread) || 0);
  const regularTaxWithoutSpread = regularTax(other - std, fs, year);
  if (i.optionType === 'nso') {
    const regularTaxWithSpread = regularTax(other + spread - std, fs, year);
    return { optionType: 'nso', spread, regularTaxWithoutSpread, regularTaxWithSpread, amti: 0, exemption: 0, tentativeMinimumTax: 0, amt: 0, extraTax: regularTaxWithSpread - regularTaxWithoutSpread, label: 'Extra federal income tax (ordinary income)' };
  }
  // ISO: no regular-tax income at exercise; AMT adds the spread. Standard deduction is disallowed for AMT, so AMTI = other income + spread.
  const amti = other + spread;
  const exemption = Math.max(0, P.exemption[fs] - P.phaseOutRate * Math.max(0, amti - P.phaseOutStart[fs]));
  const excess = Math.max(0, amti - exemption);
  const tmt = 0.26 * Math.min(excess, P.rate28Threshold) + 0.28 * Math.max(0, excess - P.rate28Threshold);
  const amt = Math.max(0, tmt - regularTaxWithoutSpread);
  return { optionType: 'iso', spread, regularTaxWithoutSpread, regularTaxWithSpread: regularTaxWithoutSpread, amti, exemption, tentativeMinimumTax: tmt, amt, extraTax: amt, label: 'Estimated AMT from exercising ISOs' };
}
