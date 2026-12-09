import React, { useEffect, useMemo, useState } from "react";
import { CalendarClock } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResetButton } from "../common/ResetButton";
import { AmortizationTable } from "../ui/AmortizationTable";
import { amortize, paymentDate } from "../../utils/calculators/loanMath";
import { usd } from "../../utils/formatNumber";

/**
 * Amortization schedule with extra payments: full monthly schedule for any fixed-rate loan, with a recurring extra payment
 * and an optional one-time lump sum, compared with the original schedule (payoff date, months saved, interest saved).
 */
const DEFAULTS = { loan: 400000, rate: 6.5, years: 30, extra: 300, lump: 0, lumpMonth: 12 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const AmortizationScheduleExtraPayments: React.FC = () => {
  const [v, setV] = useState(DEFAULTS);
  const [start, setStart] = useState({ month: 0, year: 2027 });
  useEffect(() => { const d = new Date(); d.setMonth(d.getMonth() + 1); setStart({ month: d.getMonth(), year: d.getFullYear() }); }, []);
  const num = (k: keyof typeof DEFAULTS, max = Infinity, int = false) => (val: string) =>
    setV((p) => ({ ...p, [k]: Math.min(max, Math.max(0, int ? Math.round(Number(val) || 0) : Number(val) || 0)) }));

  const months = Math.max(1, Math.round(v.years * 12));
  const base = useMemo(() => amortize({ principal: v.loan, annualRatePct: v.rate, months }), [v.loan, v.rate, months]);
  const plan = useMemo(() => amortize({ principal: v.loan, annualRatePct: v.rate, months, extraMonthly: v.extra, lumpSums: v.lump > 0 ? [{ month: Math.max(1, v.lumpMonth), amount: v.lump }] : [] }), [v, months]);
  const monthsSaved = base.months - plan.months;
  const interestSaved = base.totalInterest - plan.totalInterest;
  const hasExtra = v.extra > 0 || v.lump > 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <ToolHeader icon={CalendarClock} title="Amortization Schedule with Extra Payments"
            description="See every payment's interest and principal, and how extra monthly payments or a lump sum change your payoff date and total interest." />
          <ResetButton onReset={() => setV(DEFAULTS)} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputField label="Loan amount" type="number" min={0} prefix="$" value={v.loan} onValueChange={num('loan')} />
          <InputField label="Interest rate (yearly)" type="number" min={0} max={40} step={0.01} suffix="%" value={v.rate} onValueChange={num('rate', 40)} />
          <InputField label="Loan term" type="number" min={1} max={40} suffix="years" value={v.years} onValueChange={num('years', 40)} />
          <InputField label="Extra payment every month" type="number" min={0} prefix="$" value={v.extra} onValueChange={num('extra')} />
          <InputField label="One-time extra payment" type="number" min={0} prefix="$" value={v.lump} onValueChange={num('lump')} />
          <InputField label="Make the one-time payment with payment number" type="number" min={1} max={months} value={v.lumpMonth} onValueChange={num('lumpMonth', months, true)} />
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <span className="text-slate-700 text-xs font-semibold w-full">First payment</span>
          <select aria-label="First payment month" value={start.month} onChange={(e) => setStart((s) => ({ ...s, month: Number(e.target.value) }))}
            className="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm">
            {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <input aria-label="First payment year" type="number" min={1990} max={2100} value={start.year}
            onChange={(e) => setStart((s) => ({ ...s, year: Math.min(2100, Math.max(1990, Number(e.target.value) || s.year)) }))}
            className="w-28 px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm" />
        </div>

        {v.loan > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-indigo-600 text-white space-y-1">
              <span className="text-xs font-bold text-indigo-200">Monthly payment</span>
              <div className="text-3xl sm:text-4xl font-extrabold">{usd(plan.scheduledPayment)}</div>
              <p className="text-xs text-indigo-100">{v.extra > 0 ? `${usd(plan.scheduledPayment + v.extra)} with your ${usd(v.extra)} extra` : 'Principal and interest'}</p>
            </div>
            <div className="p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-semibold text-slate-500">Payoff date</span>
              <div className="text-2xl font-extrabold text-slate-900">{paymentDate(plan.months, start.year, start.month)}</div>
              <p className="text-xs text-slate-500">{hasExtra ? `instead of ${paymentDate(base.months, start.year, start.month)}: ${Math.floor(monthsSaved / 12)} yr ${monthsSaved % 12} mo sooner` : `${plan.months} payments`}</p>
            </div>
            <div className="p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-semibold text-slate-500">Total interest</span>
              <div className="text-2xl font-extrabold text-slate-900">{usd(plan.totalInterest, 0)}</div>
              <p className={`text-xs ${hasExtra ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>{hasExtra ? `You save ${usd(interestSaved, 0)} in interest` : `Total paid ${usd(plan.totalPaid, 0)}`}</p>
            </div>
          </div>
        )}
      </div>

      {v.loan > 0 && (
        <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
          <AmortizationTable rows={plan.rows} startMonth={start.month} startYear={start.year} />
        </div>
      )}
    </div>
  );
};
