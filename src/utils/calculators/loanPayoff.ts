/**
 * Months needed to repay a fixed-payment loan (standard annuity / amortization formula):
 *   n = ln( M / (M - B*i) ) / ln(1 + i)      where i = APR / 12, B = balance, M = monthly payment
 * Zero interest (i = 0): n = B / M. A payment that does not exceed the first month's interest never repays the loan.
 * Returns null when the loan is never repaid (payment too low), 0 when there is nothing to repay, otherwise fractional months.
 */
export function monthsToPayoff(balance: number, annualRatePercent: number, monthlyPayment: number): number | null {
  const B = Number(balance) || 0, M = Number(monthlyPayment) || 0, i = (Number(annualRatePercent) || 0) / 100 / 12;
  if (B <= 0) return 0;
  if (M <= 0) return null;
  if (i === 0) return B / M;
  if (M <= B * i) return null;
  return Math.log(M / (M - B * i)) / Math.log(1 + i);
}
