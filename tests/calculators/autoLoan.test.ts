import { describe, it, expect } from 'vitest';
import { autoLoanPrincipal } from '../../src/utils/calculators/autoLoan';
const base = { price: 35000, downPayment: 5000, tradeInValue: 4000, tradeInOwed: 1000, salesTaxRatePercent: 6.5 };
describe('autoLoanPrincipal', () => {
  it('default example: tax 2,015; equity 3,000; principal 35,000 + 2,015 - 5,000 - 3,000 = 29,015', () => { const r = autoLoanPrincipal(base); expect(r.salesTax).toBeCloseTo(2015, 8); expect(r.principal).toBeCloseTo(29015, 8); });
  it('negative equity is rolled into the loan: value 1,000, owed 4,000 -> +3,000', () => { const r = autoLoanPrincipal({ ...base, tradeInValue: 1000, tradeInOwed: 4000 }); expect(r.tradeInEquity).toBe(-3000); expect(r.principal).toBeCloseTo(35000 + (34000 * 0.065) - 5000 + 3000, 8); });
  it('zero equity changes nothing', () => { expect(autoLoanPrincipal({ ...base, tradeInValue: 2000, tradeInOwed: 2000 }).tradeInEquity).toBe(0); });
  it('never negative', () => { expect(autoLoanPrincipal({ ...base, downPayment: 99999 }).principal).toBe(0); });
  it('invalid input is safe', () => { expect(autoLoanPrincipal({ price: NaN, downPayment: NaN, tradeInValue: NaN, tradeInOwed: NaN, salesTaxRatePercent: NaN }).principal).toBe(0); });
});
