import React, { useState } from "react";
import { Users, Clock, Briefcase, Calendar } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";

export const FullTimeEquivalentFteCalculator: React.FC = () => {
  const [fullTimeEmployees, setFullTimeEmployees] = useState<number>(18);
  const [totalPartTimeWeeklyHours, setTotalPartTimeWeeklyHours] = useState<number>(360);
  const [standardFullTimeHoursPerWeek, setStandardFullTimeHoursPerWeek] = useState<number>(40); // 40 or 30 (ACA)

  const handleReset = () => {
    setFullTimeEmployees(18);
    setTotalPartTimeWeeklyHours(360);
    setStandardFullTimeHoursPerWeek(40);
  };

  const partTimeFte = standardFullTimeHoursPerWeek > 0 ? totalPartTimeWeeklyHours / standardFullTimeHoursPerWeek : 0;
  const totalCompanyFte = fullTimeEmployees + partTimeFte;
  // ACA employer count: each month, every 120 hours of service by part-time staff counts as one FTE (so weekly hours × 52 ÷ 12 ÷ 120).
  // This assumes no individual part-timer works more than 120 hours in a month (about 27 hours a week). 50 or more FTEs is a large employer.
  const acaPartTimeFte = Math.max(0, totalPartTimeWeeklyHours) * (52 / 12) / 120;
  const acaTotalFte = fullTimeEmployees + acaPartTimeFte;
  const isApplicableLargeEmployerAca = acaTotalFte >= 50;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Part-Time Hours to Full-Time Equivalent (FTE) Solver"
        description="Convert part-time employee hours into Full-Time Equivalents (FTE) for workforce planning and ACA compliance."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Full-Time Employees (40 hrs/wk)"
            value={fullTimeEmployees}
            onValueChange={(val) => setFullTimeEmployees(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
          />
          <InputField
            label="Cumulative Part-Time Weekly Hours"
            value={totalPartTimeWeeklyHours}
            onValueChange={(val) => setTotalPartTimeWeeklyHours(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
          />
          <InputField
            label="Standard FTE Hours per Week"
            value={standardFullTimeHoursPerWeek}
            onValueChange={(val) => setStandardFullTimeHoursPerWeek(Math.max(20, Number(val) || 0))}
            type="number"
            min={20}
          />
        </div>

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <ResultCard
            title="Part-Time FTE Equivalent"
            value={`${partTimeFte.toFixed(2)} FTE`}
            subtitle={`From ${totalPartTimeWeeklyHours} part-time hours`}
            variant="light"
          />
          <ResultCard
            title="Total Headcount (FTE)"
            value={`${totalCompanyFte.toFixed(2)} FTE`}
            subtitle="Combined organizational capacity"
            variant="indigo"
          />
          <ResultCard
            title="ACA Large Employer Status"
            value={isApplicableLargeEmployerAca ? "Likely Applicable Large Employer" : "Likely under the 50-FTE threshold"}
            subtitle={`ACA-style count: ${acaTotalFte.toFixed(1)} FTE (part-time hours ÷ 120 a month). Confirm with an adviser.`}
            variant="light"
          />
        </div>
      </div>
    </div>
  );
};
