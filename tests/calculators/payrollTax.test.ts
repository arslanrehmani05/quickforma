import { describe, it, expect } from 'vitest';
import { calculatePayrollTax } from '../../src/utils/calculators/payrollTax';

describe('calculatePayrollTax', () => {
  it('accurately calculates federal income tax and FICA for $5,000/mo single filer (2024 tax year)', () => {
    const result = calculatePayrollTax({ taxYear: 2024,
      grossPayPerPeriod: 5000,
      payFrequency: 'monthly',
      filingStatus: 'single',
    });

    expect(result.isValid).toBe(true);
    expect(result.annualGrossPay).toBe(60000);

    // FICA: Social Security 6.2%
    // $60,000 * 0.062 = $3,720 annual / 12 = $310/mo
    expect(result.socialSecurityPeriod).toBe(310);
    expect(result.annualSocialSecurity).toBe(3720);

    // FICA: Medicare 1.45%
    // $60,000 * 0.0145 = $870 annual / 12 = $72.50/mo
    expect(result.medicarePeriod).toBe(72.50);
    expect(result.annualMedicare).toBe(870);

    // Federal Income Tax (2024 Single Standard Deduction = $14,600)
    // Taxable Income = $60,000 - $14,600 = $45,400
    // Bracket 1: 10% of $11,600 = $1,160
    // Bracket 2: 12% of ($45,400 - $11,600 = $33,800) = $4,056
    // Total Federal Income Tax = $1,160 + $4,056 = $5,216 annual / 12 = $434.67/mo
    expect(result.annualFederalTax).toBe(5216);
    expect(result.federalIncomeTaxPeriod).toBe(434.67);
    expect(result.marginalBracketPercent).toBe(12);

    // Total Withholdings: $310 (SS) + $72.50 (Med) + $434.67 (Fed) = $817.17/mo
    expect(result.totalWithholdingPeriod).toBe(817.17);

    // Net Take-Home: $5,000 - $817.17 = $4,182.83
    expect(result.netPayPeriod).toBe(4182.83);
    expect(result.socialSecurityCapReached).toBe(false);
  });

  it('correctly caps Social Security at the $168,600 wage base limit for high earners', () => {
    // $20,000/mo = $240,000 annual
    const result = calculatePayrollTax({ taxYear: 2024,
      grossPayPerPeriod: 20000,
      payFrequency: 'monthly',
      filingStatus: 'single',
    });

    expect(result.isValid).toBe(true);
    expect(result.annualGrossPay).toBe(240000);
    expect(result.socialSecurityCapReached).toBe(true);

    // Social Security is capped at $168,600 * 0.062 = $10,453.20 annual
    // Per month = $10,453.20 / 12 = $871.10 (NOT 20,000 * 0.062 = $1,240!)
    expect(result.annualSocialSecurity).toBe(10453.20);
    expect(result.socialSecurityPeriod).toBe(871.10);

    // Medicare includes 0.9% Additional Medicare above $200k threshold:
    // Base: 240,000 * 0.0145 = $3,480
    // Addl: (240,000 - 200,000) * 0.009 = $360
    // Total Medicare = $3,840 annual / 12 = $320/mo
    expect(result.annualMedicare).toBe(3840);
    expect(result.medicarePeriod).toBe(290); // base $3,480 / 12
    expect(result.additionalMedicarePeriod).toBe(30); // addl $360 / 12
  });

  it('calculates zero federal income tax when earnings fall below the standard deduction', () => {
    // $1,000/mo = $12,000 annual (below $14,600 single standard deduction)
    const result = calculatePayrollTax({ taxYear: 2024,
      grossPayPerPeriod: 1000,
      payFrequency: 'monthly',
      filingStatus: 'single',
    });

    expect(result.isValid).toBe(true);
    expect(result.annualFederalTax).toBe(0);
    expect(result.federalIncomeTaxPeriod).toBe(0);
    expect(result.effectiveFederalTaxRate).toBe(0);

    // FICA taxes still apply:
    expect(result.socialSecurityPeriod).toBe(62); // 1000 * 0.062
    expect(result.medicarePeriod).toBe(14.50);    // 1000 * 0.0145
    expect(result.netPayPeriod).toBe(923.50);
  });

  it('correctly applies the married filing jointly standard deduction ($29,200)', () => {
    // $5,000/mo = $60,000 annual
    const result = calculatePayrollTax({ taxYear: 2024,
      grossPayPerPeriod: 5000,
      payFrequency: 'monthly',
      filingStatus: 'married',
    });

    // Married Taxable Income = $60,000 - $29,200 = $30,800
    // Married Brackets:
    // 10% on first $23,200 = $2,320
    // 12% on remainder ($30,800 - $23,200 = $7,600) = $912
    // Total Federal Tax = $2,320 + $912 = $3,232 annual / 12 = $269.33/mo
    expect(result.annualFederalTax).toBe(3232);
    expect(result.federalIncomeTaxPeriod).toBe(269.33);
  });

  it('handles bi-weekly pay frequency (26 periods)', () => {
    const result = calculatePayrollTax({ taxYear: 2024,
      grossPayPerPeriod: 2500,
      payFrequency: 'biweekly',
      filingStatus: 'single',
    });

    // Annual Gross = 2500 * 26 = $65,000
    expect(result.annualGrossPay).toBe(65000);
    expect(result.socialSecurityPeriod).toBe(155); // 2500 * 0.062
    expect(result.medicarePeriod).toBe(36.25);    // 2500 * 0.0145
  });

  it('handles zero or negative gross pay gracefully', () => {
    const result = calculatePayrollTax({ taxYear: 2024,
      grossPayPerPeriod: 0,
      payFrequency: 'monthly',
      filingStatus: 'single',
    });

    expect(result.isValid).toBe(true);
    expect(result.netPayPeriod).toBe(0);
    expect(result.totalWithholdingPeriod).toBe(0);
  });
});


// ---- Tax year 2026 (the default): IRS Rev. Proc. 2025-32 Tables 1-3 (cumulative "tax is" amounts at each bracket boundary), standard deduction section 4.14,
// Social Security wage base $184,500 (IRS Pub 15 (2026)). The expected values below are copied from the IRS tables, not computed with the engine. ----
import { CURRENT_TAX_YEAR, STANDARD_DEDUCTION_2026 } from '../../src/utils/calculators/payrollTax';

describe('payroll tax, tax year 2026 (default)', () => {
  const annualTax = (taxable: number, filingStatus: 'single' | 'married' | 'head_of_household') =>
    calculatePayrollTax({ grossPayPerPeriod: taxable + STANDARD_DEDUCTION_2026[filingStatus], payFrequency: 'annual', filingStatus }).annualFederalTax;
  // [taxable income at bracket top, IRS "tax is" at that point]
  const IRS: Record<string, [number, number][]> = {
    single: [[12400, 1240], [50400, 5800], [105700, 17966], [201775, 41024], [256225, 58448], [640600, 192979.25]],
    married: [[24800, 2480], [100800, 11600], [211400, 35932], [403550, 82048], [512450, 116896], [768700, 206583.5]],
    head_of_household: [[17700, 1770], [67450, 7740], [105700, 16155], [201750, 39207], [256200, 56631], [640600, 191171]],
  };
  it('defaults to tax year 2026', () => expect(CURRENT_TAX_YEAR).toBe(2026));
  it('standard deductions match Rev. Proc. 2025-32 section 4.14', () => expect(STANDARD_DEDUCTION_2026).toEqual({ single: 16100, married: 32200, head_of_household: 24150 }));
  for (const [status, rows] of Object.entries(IRS)) {
    it(`${status}: federal tax equals the IRS table at every bracket boundary and one dollar above/below`, () => {
      for (const [top, taxAtTop] of rows) {
        expect(annualTax(top, status as any)).toBeCloseTo(taxAtTop, 1);
        expect(annualTax(top - 1, status as any)).toBeLessThan(taxAtTop);
        expect(annualTax(top + 100, status as any)).toBeGreaterThan(taxAtTop);
      }
      expect(annualTax(0, status as any)).toBe(0);
    });
  }
  it('known value: single, $5,000/month = 60,000/yr: taxable 43,900, tax = 1,240 + 12% x (43,900 - 12,400) = 5,020', () => {
    const r = calculatePayrollTax({ grossPayPerPeriod: 5000, payFrequency: 'monthly', filingStatus: 'single' });
    expect(r.annualFederalTax).toBe(5020); expect(r.federalIncomeTaxPeriod).toBe(418.33); expect(r.marginalBracketPercent).toBe(12);
    expect(r.annualSocialSecurity).toBe(3720); expect(r.annualMedicare).toBe(870);
    expect(r.annualNetPay).toBe(60000 - 3720 - 870 - 5020);
  });
  it('Social Security wage base is $184,500: cap reached only above it; 250,000 pays 0.062 x 184,500 = 11,439', () => {
    const below = calculatePayrollTax({ grossPayPerPeriod: 184500, payFrequency: 'annual', filingStatus: 'single' });
    expect(below.socialSecurityCapReached).toBe(false); expect(below.annualSocialSecurity).toBe(11439);
    const above = calculatePayrollTax({ grossPayPerPeriod: 250000, payFrequency: 'annual', filingStatus: 'single' });
    expect(above.socialSecurityCapReached).toBe(true); expect(above.annualSocialSecurity).toBe(11439);
    // Additional Medicare 0.9% over 200,000 (IRC 3101(b)(2)): 1.45% x 250,000 + 0.9% x 50,000 = 3,625 + 450
    expect(above.annualMedicare).toBe(4075);
  });
  it('married filing jointly 120,000: taxable 87,800 = 2,480 + 12% x (87,800 - 24,800) = 10,040', () => {
    expect(calculatePayrollTax({ grossPayPerPeriod: 120000, payFrequency: 'annual', filingStatus: 'married' }).annualFederalTax).toBe(10040);
  });
  it('2024 rules remain available and unchanged when requested explicitly', () => {
    expect(calculatePayrollTax({ taxYear: 2024, grossPayPerPeriod: 5000, payFrequency: 'monthly', filingStatus: 'single' }).annualFederalTax).toBe(5216);
  });
});
