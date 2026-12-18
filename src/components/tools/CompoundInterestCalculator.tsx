import React, { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { InputField } from '../ui/InputField';
import { ResetButton } from '../common/ResetButton';
import { compound, type Compounding } from '../../utils/calculators/compoundMath';
import { usd, fmt } from '../../utils/formatNumber';

/**
 * Compound interest calculator: starting deposit, regular contributions (monthly or yearly, at the start or end of each period),
 * compounding frequency, optional inflation, with a year-by-year chart and table. Math: utils/calculators/compoundMath.ts.
 */
const DEFAULTS = { initial: 10000, contribution: 200, rate: 7, years: 20, inflation: 0 };
const COMPOUNDING: { v: Compounding; label: string }[] = [
  { v: 1, label: 'Yearly' }, { v: 2, label: 'Twice a year' }, { v: 4, label: 'Quarterly' }, { v: 12, label: 'Monthly' }, { v: 365, label: 'Daily' },
];
const selectCls = 'w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-indigo-600';

export const CompoundInterestCalculator: React.FC = () => {
  const [v, setV] = useState(DEFAULTS);
  const [compounding, setCompounding] = useState<Compounding>(12);
  const [freq, setFreq] = useState<'monthly' | 'yearly'>('monthly');
  const [timing, setTiming] = useState<'start' | 'end'>('end');
  const num = (k: keyof typeof DEFAULTS, max = Infinity) => (val: string) => setV((p) => ({ ...p, [k]: Math.min(max, Math.max(0, Number(val) || 0)) }));

  const r = useMemo(() => compound({ initial: v.initial, annualRatePct: v.rate, years: v.years, compounding, contribution: v.contribution, contributionFrequency: freq, contributionTiming: timing, inflationPct: v.inflation }), [v, compounding, freq, timing]);
  const maxBal = Math.max(1, ...r.years.map((y) => y.balance));
  const step = Math.max(1, Math.ceil(r.years.length / 30));
  const shownYears = r.years.filter((y, i) => (i + 1) % step === 0 || i === r.years.length - 1);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="p-5 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600"><TrendingUp className="w-6 h-6" /></div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Compound Interest Calculator</h2>
              <p className="text-slate-600 text-sm">Growth of a starting balance plus regular contributions, with any compounding frequency.</p>
            </div>
          </div>
          <ResetButton onReset={() => { setV(DEFAULTS); setCompounding(12); setFreq('monthly'); setTiming('end'); }} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Starting amount" type="number" min={0} prefix="$" value={v.initial} onValueChange={num('initial')} />
              <InputField label="Interest rate (yearly)" type="number" min={0} max={50} step={0.01} suffix="%" value={v.rate} onValueChange={num('rate', 50)} />
              <InputField label="Years to grow" type="number" min={0} max={100} value={v.years} onValueChange={num('years', 100)} />
              <div>
                <label htmlFor="ci-compounding" className="block text-slate-700 text-xs font-semibold mb-1.5">Compounding</label>
                <select id="ci-compounding" value={compounding} onChange={(e) => setCompounding(Number(e.target.value) as Compounding)} className={selectCls}>
                  {COMPOUNDING.map((c) => <option key={c.v} value={c.v}>{c.label}</option>)}
                </select>
              </div>
              <InputField label="Regular contribution" type="number" min={0} prefix="$" value={v.contribution} onValueChange={num('contribution')} />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="ci-freq" className="block text-slate-700 text-xs font-semibold mb-1.5">Every</label>
                  <select id="ci-freq" value={freq} onChange={(e) => setFreq(e.target.value as 'monthly' | 'yearly')} className={selectCls}>
                    <option value="monthly">Month</option><option value="yearly">Year</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ci-timing" className="block text-slate-700 text-xs font-semibold mb-1.5">Added at the</label>
                  <select id="ci-timing" value={timing} onChange={(e) => setTiming(e.target.value as 'start' | 'end')} className={selectCls}>
                    <option value="end">End</option><option value="start">Start</option>
                  </select>
                </div>
              </div>
              <InputField label="Inflation (optional)" type="number" min={0} max={30} step={0.1} suffix="% a year" value={v.inflation} onValueChange={num('inflation', 30)} helpText="Shows the result in today's dollars" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-indigo-600 text-white shadow-md space-y-1">
              <span className="text-xs font-bold text-indigo-100">Balance after {fmt(v.years, v.years % 1 ? 1 : 0)} years</span>
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight">{usd(r.balance)}</div>
              {v.inflation > 0 && <p className="text-xs text-indigo-100">{usd(r.realBalance)} in today's dollars at {v.inflation}% inflation</p>}
            </div>
            <dl className="grid grid-cols-3 gap-3 text-sm">
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">You put in</dt><dd className="font-bold text-slate-900">{usd(r.totalContributions, 0)}</dd></div>
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Interest earned</dt><dd className="font-bold text-emerald-700">{usd(r.totalInterest, 0)}</dd></div>
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Effective yield (APY)</dt><dd className="font-bold text-slate-900">{fmt(r.apy * 100, 3)}%</dd></div>
            </dl>
            {r.balance > 0 && (
              <div className="space-y-2">
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                  <div className="bg-indigo-500" style={{ width: `${(r.totalContributions / r.balance) * 100}%` }} />
                  <div className="bg-emerald-500" style={{ width: `${(Math.max(0, r.totalInterest) / r.balance) * 100}%` }} />
                </div>
                <p className="text-xs text-slate-600">{fmt((Math.max(0, r.totalInterest) / r.balance) * 100, 1)}% of the final balance is interest.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {r.years.length > 0 && (
        <div className="p-5 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
          <h3 className="text-base font-bold text-slate-900">Growth by year</h3>
          <div className="flex items-end gap-1 h-48" role="img" aria-label={`Balance grows from ${usd(r.years[0].balance, 0)} after year 1 to ${usd(r.balance, 0)}`}>
            {shownYears.map((y) => (
              <div key={y.year} className="flex-1 flex flex-col justify-end h-full min-w-0" title={`Year ${y.year}: ${usd(y.balance, 0)}`}>
                <div className="bg-emerald-500 rounded-t-sm" style={{ height: `${(Math.max(0, y.totalInterest) / maxBal) * 100}%` }} />
                <div className="bg-indigo-500" style={{ height: `${(y.totalContributions / maxBal) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="flex gap-4 text-xs text-slate-600">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /> Money put in</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Interest</span>
          </div>
          <div tabIndex={0} role="region" aria-label="Year-by-year growth (scrollable table)" className="max-h-96 overflow-auto rounded-2xl border border-slate-200">
            <table className="w-full text-sm tabular-nums">
              <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th scope="col" className="text-left font-semibold px-3 py-2">Year</th>
                  <th scope="col" className="text-right font-semibold px-3 py-2">Added</th>
                  <th scope="col" className="text-right font-semibold px-3 py-2">Interest</th>
                  <th scope="col" className="text-right font-semibold px-3 py-2">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {r.years.map((y) => (
                  <tr key={y.year}>
                    <td className="px-3 py-1.5">{y.year}</td>
                    <td className="px-3 py-1.5 text-right">{usd(y.contributions + (y.year === 1 ? v.initial : 0))}</td>
                    <td className="px-3 py-1.5 text-right text-emerald-700">{usd(y.interest)}</td>
                    <td className="px-3 py-1.5 text-right font-semibold">{usd(y.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
