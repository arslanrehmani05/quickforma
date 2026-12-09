import React, { useEffect, useMemo, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { ToolHeader } from '../ui/ToolHeader';
import { InputField } from '../ui/InputField';
import { ResetButton } from '../common/ResetButton';
import { AmortizationTable, BreakdownBar } from '../ui/AmortizationTable';
import { amortizeByPayment, monthlyPayment, paymentDate } from '../../utils/calculators/loanMath';
import { usd } from '../../utils/formatNumber';

/**
 * Student loan payoff: with the regular payment, and with an extra amount each month, how long until the balance is
 * gone, how much interest is paid, and what the extra saves. Fixed rate, interest = balance × rate ÷ 12 each month.
 */
const DEFAULTS = { balance: 32000, rate: 5.8, payment: 350, extra: 100 };
const yrs = (m: number) => `${Math.floor(m / 12)} yr ${m % 12} mo`;

export const StudentLoanPayoffCalculator: React.FC = () => {
  const [v, setV] = useState(DEFAULTS);
  const [start, setStart] = useState({ month: 0, year: 2027 });
  useEffect(() => { const d = new Date(); d.setMonth(d.getMonth() + 1); setStart({ month: d.getMonth(), year: d.getFullYear() }); }, []);
  const num = (k: keyof typeof DEFAULTS, max = Infinity) => (val: string) => setV((p) => ({ ...p, [k]: Math.min(max, Math.max(0, Number(val) || 0)) }));

  const base = useMemo(() => amortizeByPayment(v.balance, v.rate, v.payment), [v.balance, v.rate, v.payment]);
  const withExtra = useMemo(() => (v.extra > 0 ? amortizeByPayment(v.balance, v.rate, v.payment + v.extra) : base), [v.balance, v.rate, v.payment, v.extra, base]);
  const firstInterest = (v.balance * v.rate) / 100 / 12;
  const tenYear = monthlyPayment(v.balance, v.rate, 120);
  const plan = withExtra;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <ToolHeader icon={GraduationCap} title="Student Loan Payoff Calculator"
            description="See when your student loan will be paid off, the total interest, and how much time and money an extra monthly payment saves." />
          <ResetButton onReset={() => setV(DEFAULTS)} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <InputField label="Loan balance" type="number" min={0} prefix="$" value={v.balance} onValueChange={num('balance')} />
          <InputField label="Interest rate" type="number" min={0} max={30} step={0.01} suffix="%" value={v.rate} onValueChange={num('rate', 30)} />
          <InputField label="Monthly payment" type="number" min={0} prefix="$" value={v.payment} onValueChange={num('payment')} helpText={v.balance > 0 ? `10-year payment: ${usd(tenYear)}` : undefined} />
          <InputField label="Extra each month" type="number" min={0} prefix="$" value={v.extra} onValueChange={num('extra')} />
        </div>

        {v.balance > 0 && (plan === null ? (
          <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-900" role="alert">
            A payment of {usd(v.payment + v.extra)} does not cover the {usd(firstInterest)} of interest added each month, so the balance would never go down. Pay more than {usd(firstInterest)} a month; paying {usd(tenYear)} clears it in 10 years.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-indigo-600 text-white space-y-1">
                <span className="text-xs font-bold text-indigo-200">Paid off in</span>
                <div className="text-3xl font-extrabold">{yrs(plan.months)}</div>
                <p className="text-xs text-indigo-100">{plan.months} payments of {usd(v.payment + v.extra)}, last one {paymentDate(plan.months, start.year, start.month)}</p>
              </div>
              <div className="p-5 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-xs font-semibold text-slate-500">Total interest</span>
                <div className="text-2xl font-extrabold text-slate-900">{usd(plan.totalInterest)}</div>
                <p className="text-xs text-slate-500">Total paid {usd(plan.totalPaid)}</p>
              </div>
              <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50 space-y-1">
                <span className="text-xs font-semibold text-emerald-800">Saved by the extra {usd(v.extra)}</span>
                {v.extra > 0 && base ? (
                  <>
                    <div className="text-2xl font-extrabold text-emerald-800">{usd(base.totalInterest - plan.totalInterest)}</div>
                    <p className="text-xs text-emerald-800">and {yrs(base.months - plan.months)} sooner than paying {usd(v.payment)} ({yrs(base.months)})</p>
                  </>
                ) : v.extra > 0 ? (
                  <p className="text-sm text-emerald-800">Without the extra, {usd(v.payment)} would not cover the interest, so the loan would never be paid off.</p>
                ) : (
                  <p className="text-sm text-emerald-800">Add an extra monthly amount to see the interest and time it saves.</p>
                )}
              </div>
            </div>
            <BreakdownBar parts={[{ label: 'Balance', value: v.balance, color: '#4f46e5' }, { label: 'Interest', value: plan.totalInterest, color: '#f59e0b' }]} />
          </>
        ))}
      </div>

      {plan && plan.rows.length > 0 && (
        <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
          <AmortizationTable rows={plan.rows} startMonth={start.month} startYear={start.year} fileName="student-loan-schedule.csv" />
        </div>
      )}
    </div>
  );
};
