/**
 * Shared fixed-rate loan math for the mortgage, amortization and loan payoff tools.
 * Standard US amortization: monthly compounding, payment = P·r / (1 − (1 + r)^−n), interest each month = balance × r.
 */

export function monthlyPayment(principal: number, annualRatePct: number, months: number): number {
  if (!(principal > 0) || !(months > 0)) return 0;
  const r = annualRatePct / 100 / 12;
  if (!(r > 0)) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

export interface AmortizationRow {
  month: number; // 1-based payment number
  payment: number; // scheduled principal + interest actually paid this month (last payment may be smaller)
  interest: number;
  principal: number; // scheduled principal portion
  extra: number; // extra principal paid this month
  balance: number; // after this payment
}

export interface AmortizationResult {
  scheduledPayment: number;
  rows: AmortizationRow[];
  totalInterest: number;
  totalPaid: number;
  months: number; // number of payments actually made
}

export interface AmortizationInput {
  principal: number;
  annualRatePct: number;
  months: number;
  extraMonthly?: number; // added to every payment from `extraFromMonth`
  extraFromMonth?: number; // default 1
  lumpSums?: { month: number; amount: number }[];
}

export function amortize(input: AmortizationInput): AmortizationResult {
  const { principal, annualRatePct, months } = input;
  const scheduledPayment = monthlyPayment(principal, annualRatePct, months);
  const r = annualRatePct / 100 / 12 > 0 ? annualRatePct / 100 / 12 : 0;
  const extraMonthly = Math.max(0, input.extraMonthly || 0);
  const from = Math.max(1, Math.floor(input.extraFromMonth || 1));
  const lumps = new Map<number, number>();
  for (const l of input.lumpSums || []) if (l.amount > 0 && l.month >= 1) lumps.set(Math.floor(l.month), (lumps.get(Math.floor(l.month)) || 0) + l.amount);

  const rows: AmortizationRow[] = [];
  let balance = principal > 0 ? principal : 0;
  let totalInterest = 0, totalPaid = 0;
  for (let m = 1; balance > 0.005 && m <= months; m++) {
    const interest = balance * r;
    let principalPart = Math.min(balance, scheduledPayment - interest);
    if (principalPart < 0) principalPart = 0; // cannot happen for a fully amortizing payment, kept as a guard
    let extra = (m >= from ? extraMonthly : 0) + (lumps.get(m) || 0);
    extra = Math.min(extra, balance - principalPart);
    balance = balance - principalPart - extra;
    if (balance < 0.005) balance = 0;
    const paid = interest + principalPart;
    totalInterest += interest;
    totalPaid += paid + extra;
    rows.push({ month: m, payment: paid, interest, principal: principalPart, extra, balance });
  }
  return { scheduledPayment, rows, totalInterest, totalPaid, months: rows.length };
}

export interface YearRow { year: number; interest: number; principal: number; balance: number }
/** Totals per 12-payment year (year 1 = payments 1 to 12). Principal includes extra payments. */
export function yearlyTotals(rows: AmortizationRow[]): YearRow[] {
  const out: YearRow[] = [];
  for (const row of rows) {
    const y = Math.ceil(row.month / 12);
    let cur = out[y - 1];
    if (!cur) { cur = { year: y, interest: 0, principal: 0, balance: 0 }; out[y - 1] = cur; }
    cur.interest += row.interest;
    cur.principal += row.principal + row.extra;
    cur.balance = row.balance;
  }
  return out;
}

/** "Mar 2056" for payment number `n` when the first payment is in month `startMonth` (0-11) of `startYear`. */
export function paymentDate(n: number, startYear: number, startMonth: number): string {
  const d = new Date(startYear, startMonth + n - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/** CSV of a monthly schedule, for download. Plain numbers (no thousands separators). */
export function scheduleCsv(rows: AmortizationRow[]): string {
  const head = 'Payment,Principal and interest,Interest,Principal,Extra principal,Balance';
  return [head, ...rows.map((r) => [r.month, r.payment, r.interest, r.principal, r.extra, r.balance].map((v, i) => (i === 0 ? String(v) : v.toFixed(2))).join(','))].join('\n');
}

/**
 * Schedule for a loan repaid with a fixed monthly payment (credit cards, personal loans): returns null when the payment
 * does not cover the first month's interest, so the balance would never fall. Capped at 100 years.
 */
export function amortizeByPayment(principal: number, annualRatePct: number, payment: number): AmortizationResult | null {
  const r = annualRatePct / 100 / 12 > 0 ? annualRatePct / 100 / 12 : 0;
  if (!(principal > 0)) return { scheduledPayment: payment, rows: [], totalInterest: 0, totalPaid: 0, months: 0 };
  if (!(payment > principal * r) || !(payment > 0)) return null;
  const rows: AmortizationRow[] = [];
  let balance = principal, totalInterest = 0, totalPaid = 0;
  for (let m = 1; balance > 0.005 && m <= 1200; m++) {
    const interest = balance * r;
    const principalPart = Math.min(balance, payment - interest);
    balance -= principalPart;
    if (balance < 0.005) balance = 0;
    totalInterest += interest;
    totalPaid += interest + principalPart;
    rows.push({ month: m, payment: interest + principalPart, interest, principal: principalPart, extra: 0, balance });
  }
  return { scheduledPayment: payment, rows, totalInterest, totalPaid, months: rows.length };
}
