/**
 * Compound growth with regular contributions, simulated month by month.
 * Interest compounds k times a year at the nominal rate r: between contributions the balance grows by the exact
 * equivalent monthly factor (1 + r/k)^(k/12), so results match the closed-form formulas for any compounding frequency.
 */
export type Compounding = 1 | 2 | 4 | 12 | 365;
export interface CompoundInput {
  initial: number;
  annualRatePct: number;
  years: number;
  compounding: Compounding;
  contribution: number; // per contribution period
  contributionFrequency: 'monthly' | 'yearly';
  contributionTiming: 'start' | 'end'; // of each contribution period
  inflationPct?: number;
}
export interface CompoundYear { year: number; contributions: number; interest: number; balance: number; totalContributions: number; totalInterest: number }
export interface CompoundResult { balance: number; totalContributions: number; totalInterest: number; apy: number; realBalance: number; years: CompoundYear[] }

export function compound(input: CompoundInput): CompoundResult {
  const r = Math.max(0, input.annualRatePct) / 100;
  const k = input.compounding;
  const monthlyFactor = Math.pow(1 + r / k, k / 12);
  const months = Math.max(0, Math.round(input.years * 12));
  const c = Math.max(0, input.contribution || 0);
  let balance = Math.max(0, input.initial || 0);
  let totalContrib = balance, totalInterest = 0;
  const years: CompoundYear[] = [];
  let yContrib = 0, yInterest = 0;
  for (let m = 1; m <= months; m++) {
    const isContributionMonth = input.contributionFrequency === 'monthly' || (input.contributionTiming === 'start' ? m % 12 === 1 : m % 12 === 0);
    if (c > 0 && isContributionMonth && input.contributionTiming === 'start') { balance += c; totalContrib += c; yContrib += c; }
    const interest = balance * (monthlyFactor - 1);
    balance += interest; totalInterest += interest; yInterest += interest;
    if (c > 0 && isContributionMonth && input.contributionTiming === 'end') { balance += c; totalContrib += c; yContrib += c; }
    if (m % 12 === 0 || m === months) {
      years.push({ year: Math.ceil(m / 12), contributions: yContrib, interest: yInterest, balance, totalContributions: totalContrib, totalInterest });
      yContrib = 0; yInterest = 0;
    }
  }
  const apy = Math.pow(1 + r / k, k) - 1;
  const infl = Math.max(0, input.inflationPct || 0) / 100;
  const realBalance = balance / Math.pow(1 + infl, months / 12);
  return { balance, totalContributions: totalContrib, totalInterest, apy, realBalance, years };
}
