// Guards the INDEPENDENT reference implementations used by numeric verification: they must reproduce published known answers,
// otherwise a "pass" in verify_numeric.mjs would prove nothing. Also checks the register is consistent with the case files.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
// @ts-expect-error plain .mjs
import { payment, monthsToPayoff, fvAnnual, fedTax, seTax, fvAnnuity, ficaSS, B2026_SINGLE } from '../numeric/_ref.mjs';

describe('reference implementations reproduce published known answers', () => {
  it('amortized payment: $200,000 at 6% for 30 years = $1,199.10', () => expect(payment(200000, 6, 30)).toBeCloseTo(1199.10, 2));
  it('0% loan: principal / months', () => expect(payment(12000, 0, 1)).toBeCloseTo(1000, 6));
  it('compound growth: $10,000 at 7% for 10 years = $19,671.51', () => expect(fvAnnual(10000, 7, 10)).toBeCloseTo(19671.51, 2));
  it('payoff by simulation: 0% 15,000 paying 400 = 38 months; payment <= interest never pays off', () => { expect(monthsToPayoff(15000, 0, 400)).toBe(38); expect(monthsToPayoff(10000, 12, 100)).toBeNull(); });
  it('2024 single federal tax: 100,000 taxable = 17,168.50 + ... boundary values', () => { expect(fedTax(11600)).toBeCloseTo(1160, 6); expect(fedTax(47150)).toBeCloseTo(5426, 6); expect(fedTax(100525)).toBeCloseTo(17168.5, 6); });
  it('2026 single: 12,400 at 10% = 1,240', () => expect(fedTax(12400, B2026_SINGLE)).toBeCloseTo(1240, 6));
  it('self-employment tax (Schedule SE): 29,500 net = 4,168.2; none under $400; Social Security part capped', () => {
    expect(seTax(29500, 2026)).toBeCloseTo(29500 * 0.9235 * 0.153, 4); expect(seTax(399, 2026)).toBe(0);
    expect(seTax(250000, 2026)).toBeCloseTo(0.124 * 184500 + 0.029 * 250000 * 0.9235, 4);
  });
  it('annuity future value and Social Security wage-base cap', () => { expect(fvAnnuity(1000, 0, 5)).toBe(5000); expect(ficaSS(300000, 2026)).toBeCloseTo(0.062 * 184500, 6); });
});

describe('numeric verification register', () => {
  const dir = path.resolve(__dirname, '../numeric');
  const reg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../astro/registry/numeric-verification.json'), 'utf8'));
  it('has one row per case file and every row has a status and sources', () => {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).map((f) => f.replace('.mjs', '')).sort();
    expect(reg.rows.map((r: any) => r.id).sort()).toEqual(files);
    for (const r of reg.rows) { expect(r.status).not.toBe('unreviewed'); expect(r.sources?.length).toBeGreaterThan(0); expect(r.signedOffBy).toBeNull(); expect(r.reviewStatus).toBe('pending_external_review'); }
  });
  it('no tool is marked verified without a recorded reviewer sign-off policy: summary counts add up', () => {
    const s = reg.summary; expect(s['verified-pending-signoff'] + s.partial + s.defect + s.stale + s['input-broken']).toBe(s.tools);
  });
});
