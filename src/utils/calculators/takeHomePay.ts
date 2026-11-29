/**
 * Take-home pay estimate for a SINGLE filer (US). Pure function; the component only renders its result.
 *
 * Federal income tax: IRS Rev. Proc. 2025-32 (tax year 2026) Single rate table and $16,100 standard deduction, via the shared
 * tables in payrollTax.ts. Social Security 6.2% up to the wage base ($184,500, IRS Publication 15 (2026)), Medicare 1.45%,
 * Additional Medicare Tax 0.9% on wages over $200,000 (IRC 3101(b)(2)). Pre-tax deductions (401(k), HSA, medical) reduce federal
 * and state taxable income but NOT the FICA base (a simplification that is exact for 401(k), not for cafeteria-plan items).
 * State tax is a flat percentage of income after pre-tax deductions. Annual salary only; no filing status other than Single.
 */
import { TAX_PARAMS, CURRENT_TAX_YEAR, type TaxYear } from './payrollTax';

export type TakeHomeFrequency = 'weekly' | 'biweekly' | 'semimonthly' | 'monthly';
export const PERIODS_PER_YEAR: Record<TakeHomeFrequency, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };

export interface TakeHomeInputs {
  grossSalary: number;
  payFrequency: TakeHomeFrequency;
  stateTaxRate: number; // percent
  preTaxDeductions: number;
  taxYear?: TaxYear;
}

export function calculateTakeHome(inputs: TakeHomeInputs) {
  const P = TAX_PARAMS[inputs.taxYear ?? CURRENT_TAX_YEAR] ?? TAX_PARAMS[CURRENT_TAX_YEAR];
  const gross = Math.max(0, Number(inputs.grossSalary) || 0);
  const pre = Math.max(0, Number(inputs.preTaxDeductions) || 0);
  const periods = PERIODS_PER_YEAR[inputs.payFrequency] || 26;

  const taxableFederal = Math.max(0, gross - pre - P.deduction.single);
  let federalTax = 0, prev = 0;
  for (const b of P.brackets.single) {
    if (taxableFederal <= prev) break;
    federalTax += (Math.min(taxableFederal, b.upTo) - prev) * b.rate;
    prev = b.upTo;
  }
  const socialSecurityTax = Math.min(gross, P.fica.SOCIAL_SECURITY_WAGE_BASE) * P.fica.SOCIAL_SECURITY_RATE;
  const medicareTax = gross * P.fica.MEDICARE_RATE + Math.max(0, gross - P.fica.ADDITIONAL_MEDICARE_THRESHOLD_SINGLE) * P.fica.ADDITIONAL_MEDICARE_RATE;
  const stateTax = Math.max(0, gross - pre) * ((Number(inputs.stateTaxRate) || 0) / 100);

  const totalTaxes = federalTax + socialSecurityTax + medicareTax + stateTax;
  const annualNetTakeHome = Math.max(0, gross - pre - totalTaxes);
  return {
    periods, taxableFederal, federalTax, socialSecurityTax, medicareTax, stateTax, totalTaxes, annualNetTakeHome,
    netPerPaycheck: annualNetTakeHome / periods,
    grossPerPaycheck: gross / periods,
    effectiveTaxRate: gross > 0 ? (totalTaxes / gross) * 100 : 0,
  };
}
