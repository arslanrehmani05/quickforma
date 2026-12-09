import React, { useState } from 'react';
import { DollarSign } from 'lucide-react';
import { InputField } from '../ui/InputField';
import { ResetButton } from '../common/ResetButton';
import { convertPay, PAY_UNITS, type PayUnit } from '../../utils/calculators/payPeriods';
import { usd } from '../../utils/formatNumber';

/**
 * Salary and hourly converter: any pay amount (hourly, daily, weekly, biweekly, twice a month, monthly or yearly) converted
 * to every other period, for the visitor's own hours and workdays, with figures adjusted for unpaid days off.
 * Before-tax amounts only; no tax tables (see utils/calculators/payPeriods.ts).
 */
const DEFAULTS = { amount: 75000, hoursPerWeek: 40, daysPerWeek: 5, unpaidDaysOff: 0 };

export const SalaryHourlyConverter: React.FC = () => {
  const [v, setV] = useState(DEFAULTS);
  const [unit, setUnit] = useState<PayUnit>('year');
  const num = (k: keyof typeof DEFAULTS, max = Infinity) => (val: string) => setV((p) => ({ ...p, [k]: Math.min(max, Math.max(0, Number(val) || 0)) }));
  const r = convertPay({ amount: v.amount, unit, hoursPerWeek: v.hoursPerWeek, daysPerWeek: v.daysPerWeek, unpaidDaysOff: v.unpaidDaysOff });
  const hasDaysOff = v.unpaidDaysOff > 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="p-5 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600"><DollarSign className="w-6 h-6" /></div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Salary to Hourly Converter</h2>
              <p className="text-slate-600 text-sm">Convert pay between hourly, daily, weekly, biweekly, monthly and yearly, before taxes.</p>
            </div>
          </div>
          <ResetButton onReset={() => { setV(DEFAULTS); setUnit('year'); }} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <InputField label="Pay amount" type="number" min={0} prefix="$" value={v.amount} onValueChange={num('amount')} />
          <div>
            <label htmlFor="pay-unit" className="block text-slate-700 text-xs font-semibold mb-1.5">Paid</label>
            <select id="pay-unit" value={unit} onChange={(e) => setUnit(e.target.value as PayUnit)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-indigo-600">
              {PAY_UNITS.map((u) => <option key={u.unit} value={u.unit}>{u.label}</option>)}
            </select>
          </div>
          <InputField label="Hours per week" type="number" min={1} max={100} value={v.hoursPerWeek} onValueChange={num('hoursPerWeek', 100)} />
          <InputField label="Days per week" type="number" min={1} max={7} value={v.daysPerWeek} onValueChange={num('daysPerWeek', 7)} />
          <InputField label="Holidays and vacation days per year (optional)" type="number" min={0} max={260} value={v.unpaidDaysOff} onValueChange={num('unpaidDaysOff', 260)} helpText="Days you do not work. On a salary they raise your pay per hour worked; on hourly pay they are assumed unpaid" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-indigo-600 text-white space-y-1">
            <span className="text-xs font-bold text-indigo-200">Hourly</span>
            <div className="text-3xl sm:text-4xl font-extrabold">{usd(r.unadjusted.hour)}</div>
            <p className="text-xs text-indigo-100">{v.hoursPerWeek} hours a week × 52 weeks = {Math.round(r.hoursPerYear).toLocaleString()} hours a year</p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-1">
            <span className="text-xs font-bold text-slate-300">Yearly</span>
            <div className="text-3xl sm:text-4xl font-extrabold">{usd(r.annual, 0)}</div>
            <p className="text-xs text-slate-300">Before taxes and deductions</p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-sm tabular-nums">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th scope="col" className="text-left font-semibold px-4 py-2">Pay period</th>
                <th scope="col" className="text-right font-semibold px-4 py-2">Amount</th>
                {hasDaysOff && <th scope="col" className="text-right font-semibold px-4 py-2">Adjusted for {v.unpaidDaysOff} days off</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PAY_UNITS.map((u) => (
                <tr key={u.unit} className={u.unit === unit ? 'bg-indigo-50/60' : ''}>
                  <th scope="row" className="text-left font-medium text-slate-700 px-4 py-2">{u.label}</th>
                  <td className="text-right font-semibold text-slate-900 px-4 py-2">{usd(r.unadjusted[u.unit], u.unit === 'year' ? 0 : 2)}</td>
                  {hasDaysOff && <td className="text-right text-slate-700 px-4 py-2">{usd(r.adjusted[u.unit], u.unit === 'year' ? 0 : 2)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasDaysOff && (
          <p className="text-xs text-slate-500">
            {unit === 'hour' || unit === 'day'
              ? `Paid by the ${unit} with ${v.unpaidDaysOff} unpaid days off, you work ${r.daysWorked} days and earn ${usd(r.adjusted.year, 0)} a year.`
              : `On a salary, ${v.unpaidDaysOff} days off mean the same pay covers ${r.daysWorked} days actually worked, so you earn ${usd(r.adjusted.hour)} per hour worked.`}
          </p>
        )}
      </div>
    </div>
  );
};
