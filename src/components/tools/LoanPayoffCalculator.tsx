import React, { useEffect, useMemo, useState } from 'react';
import { DollarSign } from 'lucide-react';
import { ToolHeader } from '../ui/ToolHeader';
import { InputField } from '../ui/InputField';
import { ResetButton } from '../common/ResetButton';
import { AmortizationTable } from '../ui/AmortizationTable';
import { amortizeByPayment, monthlyPayment, paymentDate } from '../../utils/calculators/loanMath';
import { usd } from '../../utils/formatNumber';

/**
 * Loan payoff calculator, two ways: (1) with this monthly payment, when is the debt paid off and what does it cost?
 * (2) to be debt-free in N months, what monthly payment is needed? Fixed rate, monthly compounding, interest = balance × rate ÷ 12.
 */
const DEFAULTS = { balance: 15000, rate: 12, payment: 400, targetMonths: 24, extra: 0 };

export const LoanPayoffCalculator: React.FC = () => {
  const [mode, setMode] = useState<'payment' | 'date'>('payment');
  const [v, setV] = useState(DEFAULTS);
  const [start, setStart] = useState({ month: 0, year: 2027 });
  useEffect(() => { const d = new Date(); d.setMonth(d.getMonth() + 1); setStart({ month: d.getMonth(), year: d.getFullYear() }); }, []);
  const num = (k: keyof typeof DEFAULTS, max = Infinity, int = false) => (val: string) =>
    setV((p) => ({ ...p, [k]: Math.min(max, Math.max(0, int ? Math.round(Number(val) || 0) : Number(val) || 0)) }));

  const needed = monthlyPayment(v.balance, v.rate, Math.max(1, v.targetMonths));
  const pay = mode === 'payment' ? v.payment + v.extra : needed;
  const plan = useMemo(() => amortizeByPayment(v.balance, v.rate, pay), [v.balance, v.rate, pay]);
  const basePlan = useMemo(() => (mode === 'payment' && v.extra > 0 ? amortizeByPayment(v.balance, v.rate, v.payment) : null), [mode, v.balance, v.rate, v.payment, v.extra]);
  const firstInterest = (v.balance * v.rate) / 100 / 12;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <ToolHeader icon={DollarSign} title="Loan Payoff Calculator"
            description="Find out when a credit card or loan will be paid off, how much interest it costs, or what payment clears it by a target date." />
          <ResetButton onReset={() => { setV(DEFAULTS); setMode('payment'); }} />
        </div>

        <div role="group" aria-label="Calculate" className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-semibold">
          <button type="button" aria-pressed={mode === 'payment'} onClick={() => setMode('payment')} className={`px-4 py-2 rounded-lg min-h-10 ${mode === 'payment' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'}`}>I pay a set amount</button>
          <button type="button" aria-pressed={mode === 'date'} onClick={() => setMode('date')} className={`px-4 py-2 rounded-lg min-h-10 ${mode === 'date' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'}`}>I want it paid off by</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputField label="Current balance" type="number" min={0} prefix="$" value={v.balance} onValueChange={num('balance')} />
          <InputField label="Interest rate (APR)" type="number" min={0} max={60} step={0.01} suffix="%" value={v.rate} onValueChange={num('rate', 60)} />
          {mode === 'payment' ? (
            <>
              <InputField label="Monthly payment" type="number" min={0} prefix="$" value={v.payment} onValueChange={num('payment')} helpText={`Must be more than the first month's interest (${usd(firstInterest)})`} />
              <InputField label="Extra each month (optional)" type="number" min={0} prefix="$" value={v.extra} onValueChange={num('extra')} />
            </>
          ) : (
            <InputField label="Pay it off in" type="number" min={1} max={600} suffix="months" value={v.targetMonths} onValueChange={num('targetMonths', 600, true)} />
          )}
        </div>

        {v.balance > 0 && (plan === null ? (
          <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-900">
            A payment of {usd(pay)} does not cover the {usd(firstInterest)} of interest added each month, so the balance would never go down. Pay more than {usd(firstInterest)} a month to make progress.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-indigo-600 text-white space-y-1">
              <span className="text-xs font-bold text-indigo-200">{mode === 'payment' ? 'Paid off in' : 'Monthly payment needed'}</span>
              <div className="text-3xl font-extrabold">{mode === 'payment' ? `${plan.months} months` : usd(needed)}</div>
              <p className="text-xs text-indigo-100">{mode === 'payment' ? `${Math.floor(plan.months / 12)} yr ${plan.months % 12} mo, last payment ${paymentDate(plan.months, start.year, start.month)}` : `for ${v.targetMonths} months, last payment ${paymentDate(v.targetMonths, start.year, start.month)}`}</p>
            </div>
            <div className="p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-semibold text-slate-500">Total interest</span>
              <div className="text-2xl font-extrabold text-slate-900">{usd(plan.totalInterest)}</div>
              <p className="text-xs text-slate-500">{basePlan ? <span className="text-emerald-700 font-semibold">{usd(basePlan.totalInterest - plan.totalInterest)} less than without the extra, and {basePlan.months - plan.months} months sooner</span> : `${((plan.totalInterest / v.balance) * 100).toFixed(1)}% of the balance`}</p>
            </div>
            <div className="p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-semibold text-slate-500">Total paid</span>
              <div className="text-2xl font-extrabold text-slate-900">{usd(plan.totalPaid)}</div>
              <p className="text-xs text-slate-500">Balance {usd(v.balance)} plus interest</p>
            </div>
          </div>
        ))}
      </div>

      {plan && plan.rows.length > 0 && (
        <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
          <AmortizationTable rows={plan.rows} startMonth={start.month} startYear={start.year} fileName="payoff-schedule.csv" />
        </div>
      )}
    </div>
  );
};
