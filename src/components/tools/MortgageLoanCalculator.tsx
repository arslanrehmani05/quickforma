import React, { useEffect, useMemo, useState } from 'react';
import { Home } from 'lucide-react';
import { InputField } from '../ui/InputField';
import { AmortizationTable, BreakdownBar } from '../ui/AmortizationTable';
import { ResetButton } from '../common/ResetButton';
import { amortize, paymentDate } from '../../utils/calculators/loanMath';
import { fmt, usd } from '../../utils/formatNumber';

/**
 * Mortgage calculator: full monthly payment (principal and interest, property tax, homeowners insurance, PMI, HOA),
 * amortization schedule, payoff date and the effect of extra principal payments.
 * PMI follows the Homeowners Protection Act automatic-termination point: it stops once the scheduled balance reaches
 * 78% of the home's original value. Tax, insurance, PMI and HOA are the visitor's own figures (examples by default).
 */
const DEFAULTS = { price: 400000, down: 80000, rate: 6.5, years: 30, taxPct: 1.1, insurance: 1800, pmiPct: 0.5, hoa: 0, extra: 0 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const MortgageLoanCalculator: React.FC = () => {
  const [v, setV] = useState(DEFAULTS);
  const [start, setStart] = useState({ month: 0, year: 2027 });
  // First payment defaults to next month in the visitor's own clock (set after load to keep server and browser output identical).
  useEffect(() => { const d = new Date(); d.setMonth(d.getMonth() + 1); setStart({ month: d.getMonth(), year: d.getFullYear() }); }, []);
  const num = (k: keyof typeof DEFAULTS, max = Infinity) => (val: string) => setV((p) => ({ ...p, [k]: Math.min(max, Math.max(0, Number(val) || 0)) }));

  const loan = Math.max(0, v.price - v.down);
  const downPct = v.price > 0 ? (Math.min(v.down, v.price) / v.price) * 100 : 0;
  const months = v.years * 12;
  const base = useMemo(() => amortize({ principal: loan, annualRatePct: v.rate, months }), [loan, v.rate, months]);
  const plan = useMemo(() => amortize({ principal: loan, annualRatePct: v.rate, months, extraMonthly: v.extra }), [loan, v.rate, months, v.extra]);

  // PMI applies while the balance at the start of the month is above 78% of the original home value.
  const pmiMonthly = loan > 0 && downPct < 20 ? (loan * v.pmiPct) / 100 / 12 : 0;
  let pmiMonths = 0;
  if (pmiMonthly > 0) {
    let startBal = loan;
    for (const r of plan.rows) { if (startBal > 0.78 * v.price) pmiMonths++; else break; startBal = r.balance; }
  }
  const tax = (v.price * v.taxPct) / 100 / 12;
  const ins = v.insurance / 12;
  const pi = plan.scheduledPayment;
  const monthly = pi + tax + ins + pmiMonthly + v.hoa;
  const payoff = plan.months ? paymentDate(plan.months, start.year, start.month) : '';
  const saved = base.totalInterest - plan.totalInterest;
  const monthsSaved = base.months - plan.months;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="p-5 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600"><Home className="w-6 h-6" /></div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Mortgage Calculator</h2>
            <p className="text-slate-600 text-sm">Monthly payment with taxes, insurance, PMI and HOA, plus your payoff date and schedule.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Home price" type="number" min={0} prefix="$" value={v.price} onValueChange={num('price')} />
              <InputField label="Down payment" type="number" min={0} prefix="$" value={v.down} onValueChange={num('down')} helpText={`${fmt(downPct, 1)}% of the price${downPct < 20 && loan > 0 ? ' (under 20%: PMI applies)' : ''}`} />
              <InputField label="Interest rate" type="number" min={0} max={30} step={0.01} suffix="%" value={v.rate} onValueChange={num('rate', 30)} />
              <div>
                <label htmlFor="mortgage-term" className="block text-slate-700 text-xs font-semibold mb-1.5">Loan term</label>
                <select id="mortgage-term" value={v.years} onChange={(e) => setV((p) => ({ ...p, years: Number(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-indigo-600">
                  {[30, 25, 20, 15, 10].map((y) => <option key={y} value={y}>{y} years</option>)}
                </select>
              </div>
            </div>
            <details className="group rounded-2xl border border-slate-200 bg-slate-50/50 open:bg-white" open>
              <summary className="cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden px-4 py-3 text-sm font-semibold text-slate-800 flex items-center justify-between">
                Taxes, insurance, PMI and HOA <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 px-4 pb-4">
                <InputField label="Property tax (per year)" type="number" min={0} max={10} step={0.01} suffix="% of price" value={v.taxPct} onValueChange={num('taxPct', 10)} helpText="Use your county's rate" />
                <InputField label="Homeowners insurance (per year)" type="number" min={0} prefix="$" value={v.insurance} onValueChange={num('insurance')} />
                <InputField label="PMI (per year)" type="number" min={0} max={5} step={0.01} suffix="% of loan" value={v.pmiPct} onValueChange={num('pmiPct', 5)} helpText="Only charged with less than 20% down" />
                <InputField label="HOA dues (per month)" type="number" min={0} prefix="$" value={v.hoa} onValueChange={num('hoa')} />
              </div>
            </details>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Extra principal (per month)" type="number" min={0} prefix="$" value={v.extra} onValueChange={num('extra')} />
              <div>
                <span className="block text-slate-700 text-xs font-semibold mb-1.5">First payment</span>
                <div className="grid grid-cols-2 gap-2">
                  <select aria-label="First payment month" value={start.month} onChange={(e) => setStart((s) => ({ ...s, month: Number(e.target.value) }))}
                    className="w-full px-3 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-indigo-600">
                    {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                  </select>
                  <input aria-label="First payment year" type="number" min={1990} max={2100} value={start.year}
                    onChange={(e) => setStart((s) => ({ ...s, year: Math.min(2100, Math.max(1990, Number(e.target.value) || s.year)) }))}
                    className="w-full px-3 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-indigo-600" />
                </div>
              </div>
            </div>
            <div className="flex justify-end"><ResetButton onReset={() => setV(DEFAULTS)} /></div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-indigo-600 text-white shadow-md space-y-1">
              <span className="text-xs font-bold text-indigo-200">Estimated monthly payment</span>
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight">{usd(monthly)}</div>
              <p className="text-xs text-indigo-100">{usd(pi)} principal and interest{monthly - pi > 0.005 ? ` + ${usd(monthly - pi)} taxes, insurance${pmiMonthly ? ', PMI' : ''}${v.hoa ? ', HOA' : ''}` : ''}</p>
            </div>
            <BreakdownBar parts={[
              { label: 'Principal & interest', value: pi, color: '#4f46e5' },
              { label: 'Property tax', value: tax, color: '#0ea5e9' },
              { label: 'Insurance', value: ins, color: '#10b981' },
              { label: 'PMI', value: pmiMonthly, color: '#f59e0b' },
              { label: 'HOA', value: v.hoa, color: '#a855f7' },
            ]} />
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Loan amount</dt><dd className="font-bold text-slate-900">{usd(loan, 0)}</dd></div>
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Total interest</dt><dd className="font-bold text-slate-900">{usd(plan.totalInterest, 0)}</dd></div>
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Payoff date</dt><dd className="font-bold text-slate-900">{payoff || '–'}</dd></div>
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">PMI ends</dt><dd className="font-bold text-slate-900">{pmiMonthly > 0 ? `${paymentDate(pmiMonths + 1, start.year, start.month)} (after ${pmiMonths} payments)` : 'No PMI'}</dd></div>
            </dl>
            {v.extra > 0 && loan > 0 && (
              <p className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                Paying {usd(v.extra)} extra each month pays the loan off {Math.floor(monthsSaved / 12)} years {monthsSaved % 12} months sooner and saves {usd(saved, 0)} in interest.
              </p>
            )}
            {v.down > v.price && <p className="text-sm text-rose-600">The down payment is larger than the home price, so there is no loan.</p>}
          </div>
        </div>
      </div>

      {loan > 0 && (
        <div className="p-5 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <AmortizationTable rows={plan.rows} startMonth={start.month} startYear={start.year} fileName="mortgage-schedule.csv" />
        </div>
      )}
    </div>
  );
};
