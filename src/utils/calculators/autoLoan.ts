/**
 * Amount financed for a car purchase with a trade-in.
 * Positive equity (trade-in value above the payoff) reduces the loan; NEGATIVE equity (you owe more than the car is worth) is rolled into the new loan, so it must increase it.
 * The previous calculator floored equity at zero, which silently dropped negative equity and understated the loan, the payment and the interest.
 * Sales tax: charged on price minus the trade-in value (a trade-in credit). That credit exists in many states but not all (for example California taxes the full price); it is an input-free assumption of this tool, not modelled by state.
 */
export function autoLoanPrincipal(i: { price: number; downPayment: number; tradeInValue: number; tradeInOwed: number; salesTaxRatePercent: number }) {
  const price = Math.max(0, Number(i.price) || 0), down = Math.max(0, Number(i.downPayment) || 0), value = Math.max(0, Number(i.tradeInValue) || 0), owed = Math.max(0, Number(i.tradeInOwed) || 0);
  const tradeInEquity = value - owed; // may be negative
  const salesTax = Math.max(0, price - value) * (Math.max(0, Number(i.salesTaxRatePercent) || 0) / 100);
  return { tradeInEquity, salesTax, principal: Math.max(0, price + salesTax - down - tradeInEquity) };
}
