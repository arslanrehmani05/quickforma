import { describe, it, expect } from 'vitest';
import { calculatePayrollTax, STANDARD_DEDUCTION_2027, FICA_2027, type FilingStatus } from '../../src/utils/calculators/payrollTax';
import { calculateEmployerCost } from '../../src/utils/calculators/employerCost';
import { calculateTakeHome } from '../../src/utils/calculators/takeHomePay';

/**
 * Tax year 2027. Reference values are copied from the primary documents, not computed by the code under test:
 *  - IRS Revenue Procedure 2026-35 section 3.01: for every bracket boundary the printed "tax is" amount of the NEXT row equals the tax at the boundary
 *    (Table 3 unmarried, Table 1 joint, Table 2 head of household), and section 3.15 the standard deductions;
 *  - SSA contribution and benefit base for 2027: $192,300.
 */
const PRINTED: Record<FilingStatus, [number, number][]> = {
  single: [[12800, 1280], [52025, 5987], [109125, 18549], [208325, 42357], [264550, 60349], [661375, 199237.75]],
  married: [[25600, 2560], [104050, 11974], [218250, 37098], [416650, 84714], [529100, 120698], [793650, 213290.5]],
  head_of_household: [[18250, 1825], [69650, 7993], [109100, 16672], [208300, 40480], [264550, 58480], [661350, 197360]],
};

describe('2027 federal income tax withholding tables (IRS Rev. Proc. 2026-35)', () => {
  it('standard deductions: unmarried 16,600, joint 33,200, head of household 24,925', () => {
    expect(STANDARD_DEDUCTION_2027).toEqual({ single: 16600, married: 33200, head_of_household: 24925 });
  });
  for (const status of Object.keys(PRINTED) as FilingStatus[]) {
    it(`${status}: tax at every bracket boundary equals the printed IRS amount, and one dollar more adds the next rate`, () => {
      for (const [limit, printed] of PRINTED[status]) {
        const gross = limit + STANDARD_DEDUCTION_2027[status];
        const r = calculatePayrollTax({ grossPayPerPeriod: gross, payFrequency: 'annual', filingStatus: status, taxYear: 2027 });
        expect(r.annualFederalTax, `${status} at ${limit}`).toBeCloseTo(printed, 2);
        const above = calculatePayrollTax({ grossPayPerPeriod: gross + 1, payFrequency: 'annual', filingStatus: status, taxYear: 2027 });
        expect(above.annualFederalTax - r.annualFederalTax).toBeGreaterThan(0.099); // 10% is the smallest marginal rate
      }
    });
  }
  it('hand-worked: single, 5,000 a month (60,000 a year): taxable 43,400; tax 1,280 + 12% x 30,600 = 4,952; net monthly 4,204.83', () => {
    const r = calculatePayrollTax({ grossPayPerPeriod: 5000, payFrequency: 'monthly', filingStatus: 'single', taxYear: 2027 });
    expect(r.annualFederalTax).toBeCloseTo(4952, 2);
    expect(r.socialSecurityPeriod).toBeCloseTo(310, 2);
    expect(r.medicarePeriod).toBeCloseTo(72.5, 2);
    expect(r.federalIncomeTaxPeriod).toBeCloseTo(412.67, 2);
    expect(r.netPayPeriod).toBeCloseTo(4204.83, 1);
  });
  it('Social Security stops at the 2027 wage base of 192,300: 200,000 a year pays 11,922.60', () => {
    expect(FICA_2027.SOCIAL_SECURITY_WAGE_BASE).toBe(192300);
    const r = calculatePayrollTax({ grossPayPerPeriod: 200000, payFrequency: 'annual', filingStatus: 'single', taxYear: 2027 });
    expect(r.annualSocialSecurity).toBeCloseTo(0.062 * 192300, 2);
    expect(r.socialSecurityCapReached).toBe(true);
  });
  it('2026 is unchanged and still the default', () => {
    const d = calculatePayrollTax({ grossPayPerPeriod: 5000, payFrequency: 'monthly', filingStatus: 'single' });
    const y = calculatePayrollTax({ grossPayPerPeriod: 5000, payFrequency: 'monthly', filingStatus: 'single', taxYear: 2026 });
    expect(d.netPayPeriod).toBe(y.netPayPeriod);
    expect(y.annualFederalTax).toBeCloseTo(5020, 2);
  });
});

describe('2027 in the tools that share the tables', () => {
  it('employer cost: employer Social Security on a 200,000 salary is 192,300 x 6.2% = 11,922.60 in 2027 (11,439.00 in 2026)', () => {
    const base = { baseSalary: 200000, sutaRatePercent: 0, workersCompRatePercent: 0, healthBenefitAnnual: 0, retirementMatchPercent: 0 };
    expect(calculateEmployerCost({ ...base, taxYear: 2027 }).ficaSs).toBeCloseTo(11922.6, 2);
    expect(calculateEmployerCost({ ...base, taxYear: 2026 }).ficaSs).toBeCloseTo(11439, 2);
  });
  it('take-home pay: 85,000 gross with 4,000 pre-tax, single, 2027', () => {
    // taxable = 85,000 - 4,000 - 16,600 = 64,400; tax = 5,987 + 22% x (64,400 - 52,025) = 5,987 + 2,722.50 = 8,709.50
    const r = calculateTakeHome({ grossSalary: 85000, payFrequency: 'biweekly', stateTaxRate: 4.5, preTaxDeductions: 4000, taxYear: 2027 } as any);
    expect(r.federalTax).toBeCloseTo(8709.5, 2);
    expect(r.socialSecurityTax).toBeCloseTo(5270, 2);
  });
});
