/**
 * Self-employment (SE) tax and Additional Medicare Tax on self-employment income, US, tax year 2026.
 * Primary sources: IRS Schedule SE (Form 1040) 2026 and Form 8959:
 *   Sch SE line 4a: net profit x 92.35% (0.9235); you owe SE tax if net earnings from SE are $400 or more (line 4c);
 *   line 7: maximum combined wages and SE earnings subject to Social Security tax = $184,500 for 2026;
 *   line 8a-8d: total Social Security wages and tips from other employment (W-2 box 3, tips, Form 8919); line 9 = line 7 - line 8d (not below 0);
 *   line 10: 12.4% x the SMALLER of line 6 (SE earnings) or line 9; line 11: 2.9% x line 6 (no limit); line 12: SE tax; line 13: deduction = 50% of line 12;
 *   Form 8959 Part II: Additional Medicare Tax 0.9% on SE earnings above (threshold - Medicare wages), threshold $200,000 for Single/Head of household
 *   ($250,000 joint, $125,000 separate); line 11 = threshold - Medicare wages (not below 0), line 12 = SE earnings - line 11 (not below 0). This is NOT part of
 *   Schedule SE tax and is not deductible (so it is excluded from the one-half deduction).
 * Not modelled: other filing statuses (the Single threshold is used), net operating losses, farm optional methods, church employee income, Form 8919 wages
 * (enter them in the Social Security wages field), a spouse's wages.
 */
export const SE_TAX_PARAMS = {
  2026: { ssWageBase: 184500, ssRate: 0.124, medicareRate: 0.029, earningsFactor: 0.9235, minimumSeEarnings: 400, additionalMedicareRate: 0.009, additionalMedicareThresholdSingle: 200000 },
  // 2027: the Social Security wage base is the SSA's 2027 contribution and benefit base (announced October 14, 2026); every other parameter is statutory and not indexed.
  2027: { ssWageBase: 192300, ssRate: 0.124, medicareRate: 0.029, earningsFactor: 0.9235, minimumSeEarnings: 400, additionalMedicareRate: 0.009, additionalMedicareThresholdSingle: 200000 },
} as const;
export const SELECTABLE_SE_TAX_YEARS: readonly SeTaxYear[] = [2026, 2027];
export type SeTaxYear = keyof typeof SE_TAX_PARAMS;
export const CURRENT_SE_TAX_YEAR: SeTaxYear = 2026;

export interface SelfEmploymentTaxInputs {
  netProfit: number;
  /** Social Security wages and tips from other employment (W-2 box 3 + 7, Form 8919): they use up the wage base first. Default 0. */
  otherSocialSecurityWages?: number;
  /** Medicare wages from other employment (W-2 box 5); defaults to the Social Security wages. */
  otherMedicareWages?: number;
  taxYear?: SeTaxYear;
}

export function calculateSelfEmploymentTax(i: SelfEmploymentTaxInputs) {
  const P = SE_TAX_PARAMS[i.taxYear ?? CURRENT_SE_TAX_YEAR];
  const net = Math.max(0, Number(i.netProfit) || 0);
  const ssWages = Math.max(0, Number(i.otherSocialSecurityWages) || 0);
  const medicareWages = Math.max(0, Number(i.otherMedicareWages ?? i.otherSocialSecurityWages) || 0);
  const ssBaseRemaining = Math.max(0, P.ssWageBase - ssWages);          // Schedule SE line 9
  const seEarnings = net * P.earningsFactor;                             // line 4a / 6
  if (seEarnings < P.minimumSeEarnings) {                                // line 4c: under $400, no SE tax
    return { seEarnings, owes: false, ssTaxableEarnings: 0, socialSecurityTax: 0, medicareTax: 0, seTax: 0, deductibleHalf: 0, additionalMedicareTax: 0, ssBaseRemaining };
  }
  const ssTaxableEarnings = Math.min(seEarnings, ssBaseRemaining);       // smaller of line 6 or line 9
  const socialSecurityTax = P.ssRate * ssTaxableEarnings;                // line 10
  const medicareTax = P.medicareRate * seEarnings;                       // line 11
  const seTax = socialSecurityTax + medicareTax;                         // line 12
  const additionalMedicareTax = P.additionalMedicareRate * Math.max(0, seEarnings - Math.max(0, P.additionalMedicareThresholdSingle - medicareWages)); // Form 8959 lines 9-13
  return { seEarnings, owes: true, ssTaxableEarnings, socialSecurityTax, medicareTax, seTax, deductibleHalf: 0.5 * seTax, additionalMedicareTax, ssBaseRemaining };
}
