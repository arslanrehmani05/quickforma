// INDEPENDENT reference implementations for numeric verification. Written from the cited published formulas/rules, never copied from the components.
// Every function states its source. Where an official figure changes yearly the tax year is explicit.

/** Level-payment amortization (standard annuity formula): M = P*r / (1 - (1+r)^-n); r = 0 -> P/n. Source: any lending textbook; CFPB. */
export const payment = (P, annualPct, years) => { const n = years * 12, r = annualPct / 1200; return r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n)); };

/** Months to pay off a balance by month-by-month simulation (independent of the closed-form log formula). Returns null if never repaid. */
export const monthsToPayoff = (balance, annualPct, pay) => {
  const r = annualPct / 1200; let b = balance, m = 0;
  if (b <= 0) return 0;
  while (b > 1e-9 && m < 2000) { const interest = b * r; if (pay <= interest + 1e-12) return null; b = b + interest - pay; m++; }
  return m < 2000 ? m : null;
};

/** Total interest of a level-payment schedule paying `pay` per month, last payment partial. */
export const payoffSim = (balance, annualPct, pay, cap = 360) => {
  const r = annualPct / 1200; let b = balance, m = 0, interest = 0;
  while (b > 0 && m < cap) { m++; const i = b * r; interest += i; const principal = Math.min(b, pay - i); if (principal <= 0) return null; b -= principal; }
  return { months: m, interest };
};

/** Future value of compounded principal, annual compounding. */
export const fvAnnual = (P, annualPct, years) => P * Math.pow(1 + annualPct / 100, years);

/** US federal income tax, Single filer, tax year 2024. Source: IRS Rev. Proc. 2023-34 (brackets, $14,600 standard deduction). */
const B2024_SINGLE = [[11600, .10], [47150, .12], [100525, .22], [191950, .24], [243725, .32], [609350, .35], [Infinity, .37]];
export const fedTax = (taxable, brackets = B2024_SINGLE) => { let tax = 0, prev = 0; for (const [upTo, rate] of brackets) { if (taxable > prev) tax += (Math.min(taxable, upTo) - prev) * rate; prev = upTo; } return tax; };
export const STD_DED_2024_SINGLE = 14600;
/** Tax year 2026, Single (IRS Rev. Proc. 2025-32 as reported by secondary sources; confirm against the IRS text before relying on it): standard deduction $16,100. */
export const B2026_SINGLE = [[12400, .10], [50400, .12], [105700, .22], [201775, .24], [256225, .32], [640600, .35], [Infinity, .37]];
export const STD_DED_2026_SINGLE = 16100;

/** Social Security / Medicare employee-side (and employer-side) rates. Source: SSA / IRS Pub 15. Wage base: 2024 $168,600; 2025 $176,100; 2026 $184,500 (SSA fact sheet). */
export const SS_BASE = { 2024: 168600, 2025: 176100, 2026: 184500 };
export const ficaSS = (wages, year) => 0.062 * Math.min(wages, SS_BASE[year]);
export const ficaMedicare = (wages) => 0.0145 * wages;

/** Self-employment tax (IRS Schedule SE): 92.35% of net earnings; 12.4% Social Security up to the wage base + 2.9% Medicare uncapped; none below $400 net. */
export const seTax = (net, year) => { if (net < 400) return 0; const base = net * 0.9235; return 0.124 * Math.min(base, SS_BASE[year]) + 0.029 * base; };

/** Ordinary annuity future value (end-of-period contributions). */
export const fvAnnuity = (C, annualPct, years) => { const r = annualPct / 100; return r === 0 ? C * years : C * (Math.pow(1 + r, years) - 1) / r; };
