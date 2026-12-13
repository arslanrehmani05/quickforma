import React, { useState } from "react";
import { irr as solveIrr } from '../../utils/finance/irr';
import { usdSigned, usd } from '../../utils/formatNumber';
import { TrendingUp, DollarSign, Calculator, Percent } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";

export const RealEstateIrrCalculator: React.FC = () => {
  const [initialInvestment, setInitialInvestment] = useState<number>(150000);
  const [year1CashFlow, setYear1CashFlow] = useState<number>(12000);
  const [year2CashFlow, setYear2CashFlow] = useState<number>(13500);
  const [year3CashFlow, setYear3CashFlow] = useState<number>(15000);
  const [year4CashFlow, setYear4CashFlow] = useState<number>(16500);
  const [year5CashFlowAndSale, setYear5CashFlowAndSale] = useState<number>(235000); // Year 5 cash flow + sales proceeds

  const handleReset = () => {
    setInitialInvestment(150000);
    setYear1CashFlow(12000);
    setYear2CashFlow(13500);
    setYear3CashFlow(15000);
    setYear4CashFlow(16500);
    setYear5CashFlowAndSale(235000);
  };

  const cashFlows = [-initialInvestment, year1CashFlow, year2CashFlow, year3CashFlow, year4CashFlow, year5CashFlowAndSale];

  // IRR: the rate where NPV = 0, solved exactly; unavailable if the cash flows have no sign change
  const irrResult = solveIrr(cashFlows);
  const irr = irrResult.status === 'none' ? NaN : irrResult.rate;
  const irrPercent = irr * 100;
  const totalCashReturned = year1CashFlow + year2CashFlow + year3CashFlow + year4CashFlow + year5CashFlowAndSale;
  const netTotalProfit = totalCashReturned - initialInvestment;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Real Estate Internal Rate of Return (IRR) Solver"
        description="Compute 5-year annualized Internal Rate of Return (IRR), cumulative cash distributions, and capital exit gains."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputField
            label="Initial Cash Equity Invested ($)"
            value={initialInvestment}
            onValueChange={(val) => setInitialInvestment(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
            prefix="$"
          />
          <InputField
            label="Year 1 Cash Flow ($)"
            value={year1CashFlow}
            onValueChange={(val) => setYear1CashFlow(Number(val) || 0)}
            type="number"
            prefix="$"
          />
          <InputField
            label="Year 2 Cash Flow ($)"
            value={year2CashFlow}
            onValueChange={(val) => setYear2CashFlow(Number(val) || 0)}
            type="number"
            prefix="$"
          />
          <InputField
            label="Year 3 Cash Flow ($)"
            value={year3CashFlow}
            onValueChange={(val) => setYear3CashFlow(Number(val) || 0)}
            type="number"
            prefix="$"
          />
          <InputField
            label="Year 4 Cash Flow ($)"
            value={year4CashFlow}
            onValueChange={(val) => setYear4CashFlow(Number(val) || 0)}
            type="number"
            prefix="$"
          />
          <InputField
            label="Year 5 Cash Flow + Exit Sale ($)"
            value={year5CashFlowAndSale}
            onValueChange={(val) => setYear5CashFlowAndSale(Number(val) || 0)}
            type="number"
            prefix="$"
          />
        </div>

        <div className="mt-6 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ResultCard
          title="Internal Rate of Return (IRR)"
          value={Number.isFinite(irrPercent) ? `${irrPercent.toFixed(1)}%` : "None"}
          subtitle={Number.isFinite(irrPercent) ? "Annualized compound return" : "Needs at least one outflow and one inflow"}
          variant="indigo"
        />
        <ResultCard
          title="Net Cash Profit"
          value={`${usdSigned(netTotalProfit, 0)}`}
          subtitle={`Over 5-year hold period`}
          variant="light"
        />
        <ResultCard
          title="Total Cash Inflows"
          value={`${usd(totalCashReturned, 0)}`}
          subtitle={`Distributions + exit`}
          variant="light"
        />
        <ResultCard
          title="Equity Multiple"
          value={`${(totalCashReturned / (initialInvestment || 1)).toFixed(2)}x`}
          subtitle="Total cash / initial equity"
          variant="light"
        />
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h4 className="font-semibold text-slate-800">Investment Hurdle Comparison</h4>
        <p className="text-slate-600">
          {Number.isFinite(irrPercent) ? (
            <>
              An annualized IRR of <strong className="text-slate-800">{irrPercent.toFixed(1)}%</strong>{" "}
              {irrPercent >= 12 ? "is above" : irrPercent >= 8 ? "is within" : "is below"} the 8%–12% range often used as a commercial real estate cost of capital hurdle, with an Equity Multiple of <strong className="text-slate-800">{(totalCashReturned / (initialInvestment || 1)).toFixed(2)}x</strong> over 5 years.{irrResult.status === "multiple" ? " Because the cash flows change sign more than once, other rates may also set NPV to zero." : ""}
            </>
          ) : (
            <>No IRR exists for these cash flows: it needs at least one outflow and at least one inflow. The Equity Multiple is <strong className="text-slate-800">{(totalCashReturned / (initialInvestment || 1)).toFixed(2)}x</strong>.</>
          )}
        </p>
      </div>
    </div>
  );
};
