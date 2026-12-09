import React, { useState } from "react";
import { amortizeByPayment } from '../../utils/calculators/loanMath';
import { usd } from '../../utils/formatNumber';
import { CreditCard, DollarSign, TrendingDown } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";

export const DebtSnowballAvalancheCalculator: React.FC = () => {
  const [totalDebtBalance, setTotalDebtBalance] = useState<number>(28500);
  const [avgApr, setAvgApr] = useState<number>(19.5);
  const [minimumPayment, setMinimumPayment] = useState<number>(750);
  const [extraPayment, setExtraPayment] = useState<number>(350);

  const totalMonthly = (minimumPayment || 0) + (extraPayment || 0);
  const monthlyRate = ((avgApr || 0) / 100) / 12;

  // Payoff schedules from the tested loan engine: no silent 30-year cap, and null when the payment does not cover the interest
  const withExtra = amortizeByPayment(totalDebtBalance || 0, avgApr || 0, totalMonthly);
  const baseSchedule = amortizeByPayment(totalDebtBalance || 0, avgApr || 0, minimumPayment || 0);
  const canPayOff = withExtra !== null;
  const months = withExtra ? withExtra.months : 0;
  const totalInterestPaid = withExtra ? withExtra.totalInterest : 0;
  const interestSaved = withExtra && baseSchedule ? Math.max(0, baseSchedule.totalInterest - withExtra.totalInterest) : 0;
  const monthsSaved = withExtra && baseSchedule ? Math.max(0, baseSchedule.months - withExtra.months) : 0;
  const firstMonthInterest = (totalDebtBalance || 0) * monthlyRate;
  const baseNeverPaysOff = canPayOff && baseSchedule === null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <ToolHeader
            icon={CreditCard}
            title="Credit Card & Debt Acceleration Payoff"
            description="Compare accelerated debt repayment schedules, payoff timelines, and total interest saved."
          />
          <ResetButton onReset={() => {
            setTotalDebtBalance(28500);
            setAvgApr(19.5);
            setMinimumPayment(750);
            setExtraPayment(350);
          }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <InputField label="Total Consolidated Debt Balance ($)" type="number" prefix="$" value={totalDebtBalance} onChange={(e) => setTotalDebtBalance(Number(e.target.value))} />
            <InputField label="Average Annual Percentage Rate (APR %)" type="number" suffix="%" value={avgApr} onChange={(e) => setAvgApr(Number(e.target.value))} />
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Current Minimum Payment ($)" type="number" prefix="$" value={minimumPayment} onChange={(e) => setMinimumPayment(Number(e.target.value))} />
              <InputField label="Extra Monthly Payoff Cash ($)" type="number" prefix="$" value={extraPayment} onChange={(e) => setExtraPayment(Number(e.target.value))} />
            </div>
          </div>

          <div className="space-y-4">
            <ResultCard variant="dark" title="Accelerated Payoff Timeline">
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Total Interest Dollars Saved</span>
                  <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono">
                    {usd(Math.round(interestSaved), 2)}
                  </div>
                  {canPayOff ? (
                    <p className="text-xs text-slate-400">
                      Debt-free in <strong className="text-white">{months} months</strong> ({(months / 12).toFixed(1)} years){baseNeverPaysOff ? ". The minimum payment alone would never clear this debt, since it does not cover the interest." : `, saving ${monthsSaved} months off debt.`}
                    </p>
                  ) : (
                    <p className="text-xs text-amber-300">
                      A total payment of {usd(totalMonthly, 2)} does not cover the {usd(firstMonthInterest, 2)} of interest added each month, so the balance never goes down. Pay more than that each month.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 font-mono">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 block font-sans">Total Monthly Budget</span>
                    <span className="text-base font-bold text-white">{usd(totalMonthly, 2)}/mo</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 block font-sans">Total Interest Paid</span>
                    <span className="text-base font-bold text-white">{usd(Math.round(totalInterestPaid), 2)}</span>
                  </div>
                </div>
              </div>
            </ResultCard>
          </div>
        </div>
      </div>
    </div>
  );
};
