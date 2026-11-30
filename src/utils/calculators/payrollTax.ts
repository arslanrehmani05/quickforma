/**
 * US Federal Payroll & FICA Tax Calculation Engine
 * 
 * Parameter sets (calculatePayrollTax takes an optional taxYear, default CURRENT_TAX_YEAR = 2026):
 * Tax Year 2027 (selectable): IRS Rev. Proc. 2026-35 (Tables 1-3, standard deduction $33,200 / $16,600 / $24,925), Social Security wage base $192,300 (SSA, announced October 14, 2026).
 * Tax Year 2026 (current): IRS Rev. Proc. 2025-32 (rate tables Tables 1-3, standard deduction $16,100 / $32,200 / $24,150),
 *   Social Security wage base $184,500 (IRS Publication 15 (2026); SSA), Medicare 1.45%, Additional Medicare Tax 0.9% over $200,000 / $250,000 (IRC 3101(b)(2)).
 * Tax Year 2024 (historical, kept for reference and regression tests):
 * - IRS Revenue Procedure 2023-34 (2024 Tax Brackets & Standard Deductions)
 * - SSA / IRS Notice 2023-75 (2024 Social Security Wage Base Cap: $168,600)
 * 
 * Accurately models:
 * 1. Social Security (OASDI): 6.2% up to the 2024 wage base limit ($168,600).
 * 2. Medicare (HI): 1.45% on all earnings.
 * 3. Additional Medicare Tax: 0.9% on earnings above $200k (Single/HoH) or $250k (Married).
 * 4. Federal Income Tax Withholding: Progressive 2024 marginal tax brackets (10% to 37%)
 *    applied to annualized taxable pay after the 2024 standard deduction.
 */

export type FilingStatus = 'single' | 'married' | 'head_of_household';
export type PayFrequency = 'annual' | 'monthly' | 'semimonthly' | 'biweekly' | 'weekly';

export type TaxYear = 2024 | 2026 | 2027;
export const CURRENT_TAX_YEAR: TaxYear = 2026;

export interface PayrollTaxInputs {
  grossPayPerPeriod: number;
  /** Tax year whose rules apply (default CURRENT_TAX_YEAR). */
  taxYear?: TaxYear;
  payFrequency: PayFrequency;
  filingStatus: FilingStatus;
}

export interface PayrollTaxOutputs {
  grossPayPeriod: number;
  annualGrossPay: number;
  socialSecurityPeriod: number;
  medicarePeriod: number;
  additionalMedicarePeriod: number;
  totalFicaPeriod: number;
  federalIncomeTaxPeriod: number;
  totalWithholdingPeriod: number;
  netPayPeriod: number;
  annualSocialSecurity: number;
  annualMedicare: number;
  annualFederalTax: number;
  annualTotalWithholding: number;
  annualNetPay: number;
  effectiveFederalTaxRate: number; // percentage
  effectiveTotalTaxRate: number;   // percentage
  marginalBracketPercent: number;  // top federal bracket (10, 12, 22, 24, 32, 35, 37)
  socialSecurityCapReached: boolean;
  isValid: boolean;
  errorMessage?: string;
}

// 2024 IRS Social Security & Medicare limits
export const FICA_2024 = {
  SOCIAL_SECURITY_RATE: 0.062,
  SOCIAL_SECURITY_WAGE_BASE: 168600, // Capped at $168,600 for 2024
  MEDICARE_RATE: 0.0145,
  ADDITIONAL_MEDICARE_RATE: 0.009,
  ADDITIONAL_MEDICARE_THRESHOLD_SINGLE: 200000,
  ADDITIONAL_MEDICARE_THRESHOLD_MARRIED: 250000,
  ADDITIONAL_MEDICARE_THRESHOLD_HOH: 200000,
};

// 2024 IRS Standard Deductions
export const STANDARD_DEDUCTION_2024: Record<FilingStatus, number> = {
  single: 14600,
  married: 29200,
  head_of_household: 21900,
};

// 2024 Federal Income Tax Brackets (IRS Rev. Proc. 2023-34)
export interface TaxBracket {
  upTo: number;
  rate: number;
}

export const FEDERAL_BRACKETS_2024: Record<FilingStatus, TaxBracket[]> = {
  single: [
    { upTo: 11600, rate: 0.10 },
    { upTo: 47150, rate: 0.12 },
    { upTo: 100525, rate: 0.22 },
    { upTo: 191950, rate: 0.24 },
    { upTo: 243725, rate: 0.32 },
    { upTo: 609350, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  married: [
    { upTo: 23200, rate: 0.10 },
    { upTo: 94300, rate: 0.12 },
    { upTo: 201050, rate: 0.22 },
    { upTo: 383900, rate: 0.24 },
    { upTo: 487450, rate: 0.32 },
    { upTo: 731200, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  head_of_household: [
    { upTo: 16550, rate: 0.10 },
    { upTo: 63100, rate: 0.12 },
    { upTo: 100500, rate: 0.22 },
    { upTo: 191950, rate: 0.24 },
    { upTo: 243700, rate: 0.32 },
    { upTo: 609350, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

// ---- Tax Year 2026 (IRS Rev. Proc. 2025-32; SSA/IRS Pub 15 for the wage base) ----
export const FICA_2026 = {
  SOCIAL_SECURITY_RATE: 0.062,
  SOCIAL_SECURITY_WAGE_BASE: 184500,
  MEDICARE_RATE: 0.0145,
  ADDITIONAL_MEDICARE_RATE: 0.009,
  ADDITIONAL_MEDICARE_THRESHOLD_SINGLE: 200000,
  ADDITIONAL_MEDICARE_THRESHOLD_MARRIED: 250000,
  ADDITIONAL_MEDICARE_THRESHOLD_HOH: 200000,
};

// Rev. Proc. 2025-32 section 4.14: single $16,100; married filing jointly $32,200; head of household $24,150
export const STANDARD_DEDUCTION_2026: Record<FilingStatus, number> = {
  single: 16100,
  married: 32200,
  head_of_household: 24150,
};

// Rev. Proc. 2025-32 section 3.01 Tables 3 (unmarried), 1 (joint), 2 (head of household): upper limit of each bracket
export const FEDERAL_BRACKETS_2026: Record<FilingStatus, TaxBracket[]> = {
  single: [
    { upTo: 12400, rate: 0.10 },
    { upTo: 50400, rate: 0.12 },
    { upTo: 105700, rate: 0.22 },
    { upTo: 201775, rate: 0.24 },
    { upTo: 256225, rate: 0.32 },
    { upTo: 640600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  married: [
    { upTo: 24800, rate: 0.10 },
    { upTo: 100800, rate: 0.12 },
    { upTo: 211400, rate: 0.22 },
    { upTo: 403550, rate: 0.24 },
    { upTo: 512450, rate: 0.32 },
    { upTo: 768700, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  head_of_household: [
    { upTo: 17700, rate: 0.10 },
    { upTo: 67450, rate: 0.12 },
    { upTo: 105700, rate: 0.22 },
    { upTo: 201750, rate: 0.24 },
    { upTo: 256200, rate: 0.32 },
    { upTo: 640600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

// ---- Tax Year 2027 (IRS Rev. Proc. 2026-35, announced November 2026; SSA wage base announced October 14, 2026) ----
export const FICA_2027 = {
  SOCIAL_SECURITY_RATE: 0.062,
  SOCIAL_SECURITY_WAGE_BASE: 192300, // SSA contribution and benefit base for 2027
  MEDICARE_RATE: 0.0145,
  ADDITIONAL_MEDICARE_RATE: 0.009,
  ADDITIONAL_MEDICARE_THRESHOLD_SINGLE: 200000, // statutory, not indexed (IRC 3101(b)(2))
  ADDITIONAL_MEDICARE_THRESHOLD_MARRIED: 250000,
  ADDITIONAL_MEDICARE_THRESHOLD_HOH: 200000,
};

// Rev. Proc. 2026-35 section 3.15: unmarried $16,600; married filing jointly $33,200; head of household $24,925
export const STANDARD_DEDUCTION_2027: Record<FilingStatus, number> = {
  single: 16600,
  married: 33200,
  head_of_household: 24925,
};

// Rev. Proc. 2026-35 section 3.01 Tables 3 (unmarried), 1 (joint), 2 (head of household): upper limit of each bracket.
// Cross-checked against the printed cumulative tax at every boundary (for example single: 1,280 + 12% x (52,025 - 12,800) = 5,987).
export const FEDERAL_BRACKETS_2027: Record<FilingStatus, TaxBracket[]> = {
  single: [
    { upTo: 12800, rate: 0.10 },
    { upTo: 52025, rate: 0.12 },
    { upTo: 109125, rate: 0.22 },
    { upTo: 208325, rate: 0.24 },
    { upTo: 264550, rate: 0.32 },
    { upTo: 661375, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  married: [
    { upTo: 25600, rate: 0.10 },
    { upTo: 104050, rate: 0.12 },
    { upTo: 218250, rate: 0.22 },
    { upTo: 416650, rate: 0.24 },
    { upTo: 529100, rate: 0.32 },
    { upTo: 793650, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  head_of_household: [
    { upTo: 18250, rate: 0.10 },
    { upTo: 69650, rate: 0.12 },
    { upTo: 109100, rate: 0.22 },
    { upTo: 208300, rate: 0.24 },
    { upTo: 264550, rate: 0.32 },
    { upTo: 661350, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

export const TAX_PARAMS = {
  2024: { fica: FICA_2024, deduction: STANDARD_DEDUCTION_2024, brackets: FEDERAL_BRACKETS_2024 },
  2026: { fica: FICA_2026, deduction: STANDARD_DEDUCTION_2026, brackets: FEDERAL_BRACKETS_2026 },
  2027: { fica: FICA_2027, deduction: STANDARD_DEDUCTION_2027, brackets: FEDERAL_BRACKETS_2027 },
} as const;

/** Where each year's figures come from, for the page text. */
export const TAX_YEAR_SOURCES: Record<number, string> = {
  2024: 'IRS Rev. Proc. 2023-34 rate tables and standard deduction; Social Security wage base per SSA',
  2026: 'IRS Rev. Proc. 2025-32 rate tables and standard deduction; Social Security wage base per IRS Publication 15 (2026)',
  2027: 'IRS Rev. Proc. 2026-35 rate tables and standard deduction; Social Security wage base per the SSA announcement of October 14, 2026',
};

/** Years the tools let a visitor choose. The default stays CURRENT_TAX_YEAR (2026) until January 1, 2027; switch the constant then. */
export const SELECTABLE_TAX_YEARS: readonly TaxYear[] = [2026, 2027];

export const PERIODS_PER_YEAR: Record<PayFrequency, number> = {
  annual: 1,
  monthly: 12,
  semimonthly: 24,
  biweekly: 26,
  weekly: 52,
};

export function calculatePayrollTax(inputs: PayrollTaxInputs): PayrollTaxOutputs {
  const P = TAX_PARAMS[inputs.taxYear ?? CURRENT_TAX_YEAR] ?? TAX_PARAMS[CURRENT_TAX_YEAR];
  const grossPayPeriod = Math.max(0, Number(inputs.grossPayPerPeriod) || 0);
  const payFrequency = inputs.payFrequency || 'monthly';
  const filingStatus = inputs.filingStatus || 'single';

  const periods = PERIODS_PER_YEAR[payFrequency] || 12;
  const annualGrossPay = grossPayPeriod * periods;

  if (annualGrossPay <= 0) {
    return {
      grossPayPeriod: 0,
      annualGrossPay: 0,
      socialSecurityPeriod: 0,
      medicarePeriod: 0,
      additionalMedicarePeriod: 0,
      totalFicaPeriod: 0,
      federalIncomeTaxPeriod: 0,
      totalWithholdingPeriod: 0,
      netPayPeriod: 0,
      annualSocialSecurity: 0,
      annualMedicare: 0,
      annualFederalTax: 0,
      annualTotalWithholding: 0,
      annualNetPay: 0,
      effectiveFederalTaxRate: 0,
      effectiveTotalTaxRate: 0,
      marginalBracketPercent: 0,
      socialSecurityCapReached: false,
      isValid: true,
    };
  }

  // 1. Social Security (6.2% up to the wage base)
  const taxableSocialSecurity = Math.min(annualGrossPay, P.fica.SOCIAL_SECURITY_WAGE_BASE);
  const annualSocialSecurity = taxableSocialSecurity * P.fica.SOCIAL_SECURITY_RATE;
  const socialSecurityPeriod = annualSocialSecurity / periods;
  const socialSecurityCapReached = annualGrossPay > P.fica.SOCIAL_SECURITY_WAGE_BASE;

  // 2. Medicare (1.45% all wages + 0.9% additional over threshold)
  const addlThreshold = filingStatus === 'married' 
    ? P.fica.ADDITIONAL_MEDICARE_THRESHOLD_MARRIED 
    : P.fica.ADDITIONAL_MEDICARE_THRESHOLD_SINGLE;

  const baseAnnualMedicare = annualGrossPay * P.fica.MEDICARE_RATE;
  const addlAnnualMedicare = Math.max(0, annualGrossPay - addlThreshold) * P.fica.ADDITIONAL_MEDICARE_RATE;
  const annualMedicare = baseAnnualMedicare + addlAnnualMedicare;

  const medicarePeriod = baseAnnualMedicare / periods;
  const additionalMedicarePeriod = addlAnnualMedicare / periods;
  const totalFicaPeriod = socialSecurityPeriod + medicarePeriod + additionalMedicarePeriod;

  // 3. Federal Income Tax (Progressive marginal brackets after the standard deduction)
  const standardDeduction = P.deduction[filingStatus];
  const annualTaxableIncome = Math.max(0, annualGrossPay - standardDeduction);

  const brackets = P.brackets[filingStatus];
  let annualFederalTax = 0;
  let prevLimit = 0;
  let marginalBracketPercent = 0;

  for (const bracket of brackets) {
    if (annualTaxableIncome > prevLimit) {
      const taxableInBracket = Math.min(annualTaxableIncome - prevLimit, bracket.upTo - prevLimit);
      annualFederalTax += taxableInBracket * bracket.rate;
      marginalBracketPercent = Math.round(bracket.rate * 100);
      prevLimit = bracket.upTo;
    } else {
      break;
    }
  }

  const federalIncomeTaxPeriod = annualFederalTax / periods;

  // 4. Totals and Net Pay
  const totalWithholdingPeriod = totalFicaPeriod + federalIncomeTaxPeriod;
  const netPayPeriod = Math.max(0, grossPayPeriod - totalWithholdingPeriod);

  const annualTotalWithholding = totalWithholdingPeriod * periods;
  const annualNetPay = netPayPeriod * periods;

  const effectiveFederalTaxRate = annualGrossPay > 0 
    ? (annualFederalTax / annualGrossPay) * 100 
    : 0;

  const effectiveTotalTaxRate = annualGrossPay > 0 
    ? (annualTotalWithholding / annualGrossPay) * 100 
    : 0;

  return {
    grossPayPeriod: Math.round(grossPayPeriod * 100) / 100,
    annualGrossPay: Math.round(annualGrossPay * 100) / 100,
    socialSecurityPeriod: Math.round(socialSecurityPeriod * 100) / 100,
    medicarePeriod: Math.round(medicarePeriod * 100) / 100,
    additionalMedicarePeriod: Math.round(additionalMedicarePeriod * 100) / 100,
    totalFicaPeriod: Math.round(totalFicaPeriod * 100) / 100,
    federalIncomeTaxPeriod: Math.round(federalIncomeTaxPeriod * 100) / 100,
    totalWithholdingPeriod: Math.round(totalWithholdingPeriod * 100) / 100,
    netPayPeriod: Math.round(netPayPeriod * 100) / 100,
    annualSocialSecurity: Math.round(annualSocialSecurity * 100) / 100,
    annualMedicare: Math.round(annualMedicare * 100) / 100,
    annualFederalTax: Math.round(annualFederalTax * 100) / 100,
    annualTotalWithholding: Math.round(annualTotalWithholding * 100) / 100,
    annualNetPay: Math.round(annualNetPay * 100) / 100,
    effectiveFederalTaxRate: Math.round(effectiveFederalTaxRate * 10) / 10,
    effectiveTotalTaxRate: Math.round(effectiveTotalTaxRate * 10) / 10,
    marginalBracketPercent,
    socialSecurityCapReached,
    isValid: true,
  };
}
