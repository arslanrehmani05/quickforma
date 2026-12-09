import React, { useState } from "react";
import { usdSigned, usd } from '../../utils/formatNumber';
import { TrendingUp, DollarSign, Users, Target } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";

export const ConversionRateOptimizationCro: React.FC = () => {
  const [monthlyVisitors, setMonthlyVisitors] = useState<number>(45000);
  const [baselineConversionRate, setBaselineConversionRate] = useState<number>(2.2); // 2.2%
  const [targetConversionRate, setTargetConversionRate] = useState<number>(2.8); // 2.8%
  const [averageOrderValue, setAverageOrderValue] = useState<number>(85.00);

  const handleReset = () => {
    setMonthlyVisitors(45000);
    setBaselineConversionRate(2.2);
    setTargetConversionRate(2.8);
    setAverageOrderValue(85.00);
  };

  const baselineOrders = monthlyVisitors * (baselineConversionRate / 100);
  const targetOrders = monthlyVisitors * (targetConversionRate / 100);
  const additionalOrdersMonthly = targetOrders - baselineOrders;

  const baselineRevenueMonthly = baselineOrders * averageOrderValue;
  const targetRevenueMonthly = targetOrders * averageOrderValue;
  const incrementalRevenueMonthly = targetRevenueMonthly - baselineRevenueMonthly;
  const annualizedRevenueLift = incrementalRevenueMonthly * 12;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="CRO Revenue Impact & Lift Solver"
        description="Compute the bottom-line financial revenue impact of website Conversion Rate Optimization (CRO) A/B test uplifts."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Monthly Unique Website Visitors"
            value={monthlyVisitors}
            onValueChange={(val) => setMonthlyVisitors(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
          />
          <InputField
            label="Average Order Value ($)"
            value={averageOrderValue}
            onValueChange={(val) => setAverageOrderValue(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
            prefix="$"
          />
          <InputField
            label="Current Baseline Conversion Rate (%)"
            value={baselineConversionRate}
            onValueChange={(val) => setBaselineConversionRate(Math.min(100, Math.max(0.1, Number(val) || 0)))}
            type="number"
            min={0.1}
            max={100}
            step={0.1}
            suffix="%"
          />
          <InputField
            label="Improved Target Conversion Rate (%)"
            value={targetConversionRate}
            onValueChange={(val) => setTargetConversionRate(Math.min(100, Math.max(0.1, Number(val) || 0)))}
            type="number"
            min={0.1}
            max={100}
            step={0.1}
            suffix="%"
          />
        </div>

        <div className="mt-6 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ResultCard
          title="Added Monthly Revenue"
          value={`${usdSigned(incrementalRevenueMonthly, 0)}`}
          subtitle="Pure gross margin gain"
          variant="indigo"
        />
        <ResultCard
          title="Annualized Revenue Lift"
          value={`${usdSigned(annualizedRevenueLift, 0)}/yr`}
          subtitle="Without spending more on ads"
          variant="light"
        />
        <ResultCard
          title="Additional Orders"
          value={`+${Math.round(additionalOrdersMonthly).toLocaleString()} / mo`}
          subtitle={`From ${baselineConversionRate}% to ${targetConversionRate}%`}
          variant="light"
        />
        <ResultCard
          title="Relative Conversion Lift"
          value={`+${(((targetConversionRate - baselineConversionRate) / baselineConversionRate) * 100).toFixed(1)}%`}
          subtitle="Percentage improvement"
          variant="light"
        />
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h4 className="font-semibold text-slate-800">What the change is worth</h4>
        <p className="text-slate-600">
          {targetConversionRate > baselineConversionRate ? (
            <>Raising the conversion rate from {baselineConversionRate}% to {targetConversionRate}% (<strong className="text-slate-800">{(targetConversionRate - baselineConversionRate).toFixed(2)} percentage points</strong>) adds about <strong className="text-slate-800">{Math.round(additionalOrdersMonthly).toLocaleString()} orders and {usd(incrementalRevenueMonthly, 0)} a month ({usd(annualizedRevenueLift, 0)} a year)</strong> from the same traffic, with no extra ad spend.</>
          ) : targetConversionRate < baselineConversionRate ? (
            <>A drop from {baselineConversionRate}% to {targetConversionRate}% would cost about <strong className="text-slate-800">{Math.round(Math.abs(additionalOrdersMonthly)).toLocaleString()} orders and {usd(Math.abs(incrementalRevenueMonthly), 0)} a month ({usd(Math.abs(annualizedRevenueLift), 0)} a year)</strong>.</>
          ) : (
            <>Set a target rate above your current {baselineConversionRate}% to see the extra orders and revenue.</>
          )}
        </p>
      </div>
    </div>
  );
};
