import React, { useState } from "react";
import { ShieldCheck, DollarSign, TrendingUp, Heart } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { hsaContributionLimit, hsaAnnualTaxSavings, CURRENT_HSA_YEAR, SELECTABLE_HSA_YEARS, type HsaCoverage, type HsaYear } from "../../utils/calculators/hsa";
import { TaxYearSelect } from "../ui/TaxYearSelect";

export const HsaTripleTaxAdvantageCalculator: React.FC = () => {
  const [annualHsaContribution, setAnnualHsaContribution] = useState<number>(4400); // 2026 self-only limit (IRS Rev. Proc. 2025-19)
  const [coverage, setCoverage] = useState<HsaCoverage>('self');
  const [age55, setAge55] = useState<boolean>(false);
  const [taxYear, setTaxYear] = useState<HsaYear>(CURRENT_HSA_YEAR);
  const [viaPayroll, setViaPayroll] = useState<boolean>(true); // FICA savings only apply to payroll (cafeteria plan) contributions
  const [marginalTaxBracketPercent, setMarginalTaxBracketPercent] = useState<number>(24); // 24% bracket
  const [investmentYears, setInvestmentYears] = useState<number>(20);
  const [annualGrowthRatePercent, setAnnualGrowthRatePercent] = useState<number>(7.5);

  const handleReset = () => {
    setTaxYear(CURRENT_HSA_YEAR);
    setAnnualHsaContribution(4400);
    setCoverage('self');
    setAge55(false);
    setViaPayroll(true);
    setMarginalTaxBracketPercent(24);
    setInvestmentYears(20);
    setAnnualGrowthRatePercent(7.5);
  };

  // Limit for the coverage type and age (2026), applied as a ceiling on what the projection uses.
  const hsaLimit = hsaContributionLimit(coverage, age55, taxYear);
  const contribution = Math.min(annualHsaContribution, hsaLimit);
  const limitNotice = annualHsaContribution > hsaLimit ? `The ${taxYear} HSA limit for your situation is $${hsaLimit.toLocaleString()}. The projection uses $${hsaLimit.toLocaleString()}.` : null;
  // 1. Upfront tax savings: income tax at the marginal rate, plus 7.65% FICA only for payroll contributions
  const annualTaxSavings = hsaAnnualTaxSavings(contribution, marginalTaxBracketPercent, viaPayroll);
  const totalTaxSavingsOverYears = annualTaxSavings * investmentYears;

  // 2. Compound growth inside HSA
  const r = annualGrowthRatePercent / 100;
  const futureHsaBalance = r > 0
    ? contribution * ((Math.pow(1 + r, investmentYears) - 1) / r)
    : contribution * investmentYears;
  const totalCashContributed = contribution * investmentYears;
  const taxFreeInvestmentGains = Math.max(0, futureHsaBalance - totalCashContributed);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="HSA Triple-Tax Advantage Investment Growth Solver"
        description="Compute Health Savings Account (HSA) upfront tax deductions, FICA payroll savings, and tax-free compound medical wealth."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <TaxYearSelect years={SELECTABLE_HSA_YEARS} value={taxYear} onChange={setTaxYear} />
          <InputField
            label="Annual HSA Contribution ($)"
            value={annualHsaContribution}
            onValueChange={(val) => setAnnualHsaContribution(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
            helpText={`${taxYear} limit for you: $${hsaLimit.toLocaleString()}`}
          />
          <InputField
            label="Marginal Income Tax Bracket (%)"
            value={marginalTaxBracketPercent}
            onValueChange={(val) => setMarginalTaxBracketPercent(Math.min(45, Math.max(10, Number(val) || 0)))}
            type="number"
            min={10}
            suffix="%"
          />
          <InputField
            label="Investment Time Horizon (Years)"
            value={investmentYears}
            onValueChange={(val) => setInvestmentYears(Math.min(40, Math.max(1, Number(val) || 0)))}
            type="number"
            min={1}
            max={40}
          />
          <InputField
            label="Expected Investment Growth (%)"
            value={annualGrowthRatePercent}
            onValueChange={(val) => setAnnualGrowthRatePercent(Math.min(20, Math.max(0.1, Number(val) || 0)))}
            type="number"
            min={0.1}
            step={0.5}
            suffix="%"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="space-y-1.5 w-full">
            <label htmlFor="hsa-coverage" className="block text-xs font-semibold text-slate-700">HDHP Coverage</label>
            <select id="hsa-coverage" value={coverage} onChange={(e) => setCoverage(e.target.value as HsaCoverage)} className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:border-indigo-600 focus:ring-indigo-600/10 transition-all font-sans">
              <option value="self">Self-only</option>
              <option value="family">Family</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pb-3">
            <input type="checkbox" checked={age55} onChange={(e) => setAge55(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
            Age 55 or older (+$1,000 catch-up)
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pb-3">
            <input type="checkbox" checked={viaPayroll} onChange={(e) => setViaPayroll(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
            Contributed through payroll (saves 7.65% FICA)
          </label>
        </div>
        {limitNotice && <p role="status" className="mt-3 text-xs text-amber-700 font-medium">{limitNotice}</p>}

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <ResultCard
            title="Future HSA Wealth"
            value={`$${futureHsaBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle={`In ${investmentYears} years of compound investing`}
            variant="indigo"
          />
          <ResultCard
            title="Annual Tax Saved Upfront"
            value={`$${annualTaxSavings.toLocaleString('en-US', { maximumFractionDigits: 0 })}/yr`}
            subtitle={viaPayroll ? "Income tax + 7.65% FICA savings" : "Income tax savings (no FICA outside payroll)"}
            variant="indigo"
          />
          <ResultCard
            title="Tax-Free Compound Gains"
            value={`$${taxFreeInvestmentGains.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle="Zero tax on investment growth"
            variant="indigo"
          />
          <ResultCard
            title="Total Direct Tax Windfall"
            value={`$${totalTaxSavingsOverYears.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle="Cumulative upfront tax avoided"
            variant="light"
          />
        </div>
      </div>
    </div>
  );
};
