/**
 * Fully-burdened annual cost of an employee to a US employer.
 * Employer payroll taxes: Social Security 6.2% up to the wage base ($184,500 for 2026, IRS Publication 15 (2026)), Medicare 1.45% uncapped,
 * FUTA 0.6% on the first $7,000 (the net rate after the full 5.4% state credit; credit-reduction states pay more), SUTA = rate x taxable wage base.
 * ASSUMPTION (unverified): SUTA is applied to the first $10,000 of wages. Real SUTA wage bases differ widely by state (roughly $7,000 to $70,000+);
 * the caller can pass the state's base. Workers' compensation is a flat percentage of salary. No state-specific taxes, no Additional Medicare (employee-only).
 */
import { TAX_PARAMS, CURRENT_TAX_YEAR, type TaxYear } from './payrollTax';

export const FUTA_WAGE_BASE = 7000;
export const FUTA_NET_RATE = 0.006;
export const SUTA_WAGE_BASE_ASSUMED = 10000;

export interface EmployerCostInputs {
  baseSalary: number; sutaRatePercent: number; workersCompRatePercent: number; healthBenefitAnnual: number; retirementMatchPercent: number;
  taxYear?: TaxYear; sutaWageBase?: number;
}

export function calculateEmployerCost(i: EmployerCostInputs) {
  const F = (TAX_PARAMS[i.taxYear ?? CURRENT_TAX_YEAR] ?? TAX_PARAMS[CURRENT_TAX_YEAR]).fica;
  const salary = Math.max(0, Number(i.baseSalary) || 0);
  const ficaSs = Math.min(salary, F.SOCIAL_SECURITY_WAGE_BASE) * F.SOCIAL_SECURITY_RATE;
  const ficaMed = salary * F.MEDICARE_RATE;
  const futa = Math.min(salary, FUTA_WAGE_BASE) * FUTA_NET_RATE;
  const suta = Math.min(salary, i.sutaWageBase ?? SUTA_WAGE_BASE_ASSUMED) * ((Number(i.sutaRatePercent) || 0) / 100);
  const workersComp = salary * ((Number(i.workersCompRatePercent) || 0) / 100);
  const totalPayrollTaxes = ficaSs + ficaMed + futa + suta + workersComp;
  const retirementCost = salary * ((Number(i.retirementMatchPercent) || 0) / 100);
  const totalBenefits = (Number(i.healthBenefitAnnual) || 0) + retirementCost;
  const totalBurdenedCost = salary + totalPayrollTaxes + totalBenefits;
  return { ficaSs, ficaMed, futa, suta, workersComp, totalPayrollTaxes, retirementCost, totalBenefits, totalBurdenedCost, burdenMultiplier: salary > 0 ? totalBurdenedCost / salary : 1 };
}
