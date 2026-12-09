import React, { useState } from "react";
import { BarChart, DollarSign, Target, Award } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { usd } from "../../utils/formatNumber";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";

export const GlassdoorSalaryBenchmarkCalculator: React.FC = () => {
  const [offeredSalary, setOfferedSalary] = useState<number>(115000);
  const [marketP25Salary, setMarketP25Salary] = useState<number>(98000);
  const [marketP50MedianSalary, setMarketP50MedianSalary] = useState<number>(112000);
  const [marketP75Salary, setMarketP75Salary] = useState<number>(130000);

  const handleReset = () => {
    setOfferedSalary(115000);
    setMarketP25Salary(98000);
    setMarketP50MedianSalary(112000);
    setMarketP75Salary(130000);
  };

  const compaRatio = marketP50MedianSalary > 0 ? (offeredSalary / marketP50MedianSalary) * 100 : 0;
  const differenceFromMedian = offeredSalary - marketP50MedianSalary;

  // Approximate percentile by straight-line interpolation between the 25th, 50th and 75th percentile salaries.
  const points: [number, number][] = [[25, marketP25Salary], [50, marketP50MedianSalary], [75, marketP75Salary]];
  const ordered = marketP25Salary < marketP50MedianSalary && marketP50MedianSalary < marketP75Salary;
  let percentile: string;
  if (!ordered) percentile = 'Check the market figures: the 25th, 50th and 75th percentiles must increase';
  else if (offeredSalary < marketP25Salary) percentile = 'Below the 25th percentile';
  else if (offeredSalary > marketP75Salary) percentile = 'Above the 75th percentile';
  else {
    const i = offeredSalary <= marketP50MedianSalary ? 0 : 1;
    const [p1, s1] = points[i], [p2, s2] = points[i + 1];
    percentile = `About the ${Math.round(p1 + ((offeredSalary - s1) / (s2 - s1)) * (p2 - p1))}th percentile`;
  }
  const tier = offeredSalary >= marketP75Salary ? 'Top quartile (75th and above)'
    : offeredSalary >= marketP50MedianSalary ? 'Second quartile (50th to 75th)'
    : offeredSalary >= marketP25Salary ? 'Third quartile (25th to 50th)'
    : 'Bottom quartile (below 25th)';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Industry Percentile Salary Benchmark & Compa-Ratio Solver"
        description="Benchmark compensation packages against 25th, 50th (median), and 75th market percentiles and compute Compa-Ratios."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <InputField
            label="Candidate / Offered Salary ($)"
            value={offeredSalary}
            onValueChange={(val) => setOfferedSalary(Math.max(1000, Number(val) || 0))}
            type="number"
            min={1000}
            prefix="$"
          />
          <InputField
            label="Market 25th Percentile ($)"
            value={marketP25Salary}
            onValueChange={(val) => setMarketP25Salary(Math.max(1000, Number(val) || 0))}
            type="number"
            min={1000}
            prefix="$"
          />
          <InputField
            label="Market Median / 50th ($)"
            value={marketP50MedianSalary}
            onValueChange={(val) => setMarketP50MedianSalary(Math.max(1000, Number(val) || 0))}
            type="number"
            min={1000}
            prefix="$"
          />
          <InputField
            label="Market 75th Percentile ($)"
            value={marketP75Salary}
            onValueChange={(val) => setMarketP75Salary(Math.max(1000, Number(val) || 0))}
            type="number"
            min={1000}
            prefix="$"
          />
        </div>

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <ResultCard
            title="Compa-Ratio"
            value={`${compaRatio.toFixed(1)}%`}
            subtitle={compaRatio >= 100 ? `${(compaRatio - 100).toFixed(1)}% above market median` : `${(100 - compaRatio).toFixed(1)}% below market median`}
            variant="light"
          />
          <ResultCard
            title="Variance vs Median"
            value={`${differenceFromMedian > 0 ? "+" : ""}${usd(differenceFromMedian, 0)}`}
            subtitle="Dollar difference against 50th percentile"
            variant="light"
          />
          <ResultCard
            title="Market Competitive Tier"
            value={tier}
            subtitle={percentile}
            variant="light"
          />
        </div>
      </div>
    </div>
  );
};
