import React, { useState } from "react";
import { TrendingUp, DollarSign, Award, ShieldAlert } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { optionExerciseTax, SELECTABLE_OPTION_TAX_YEARS, type OptionTaxYear } from "../../utils/calculators/optionTax";
import { TaxYearSelect } from "../ui/TaxYearSelect";
import type { FilingStatus } from "../../utils/calculators/payrollTax";

export const StockOptionExerciseCalculator: React.FC = () => {
  const [vestedOptionsCount, setVestedOptionsCount] = useState<number>(10000);
  const [strikePrice, setStrikePrice] = useState<number>(2.50);
  const [fairMarketValueFmv, setFairMarketValueFmv] = useState<number>(14.00);
  const [optionType, setOptionType] = useState<'iso' | 'nso'>('iso');
  const [filingStatus, setFilingStatus] = useState<FilingStatus>('single');
  const [otherIncome, setOtherIncome] = useState<number>(150000);
  const [taxYear, setTaxYear] = useState<OptionTaxYear>(2026);

  const handleReset = () => {
    setTaxYear(2026);
    setVestedOptionsCount(10000);
    setStrikePrice(2.50);
    setFairMarketValueFmv(14.00);
    setOptionType('iso');
    setFilingStatus('single');
    setOtherIncome(150000);
  };

  const totalExerciseCost = vestedOptionsCount * strikePrice;
  const totalFairMarketValue = vestedOptionsCount * fairMarketValueFmv;
  const grossPreTaxSpread = Math.max(0, totalFairMarketValue - totalExerciseCost);
  // 2026 federal tax on the spread (IRS Rev. Proc. 2025-32; Form 6251 instructions): ISO -> AMT over regular tax; NSO -> ordinary income. See src/utils/calculators/optionTax.ts.
  const tax = optionExerciseTax({ taxYear, optionType, filingStatus, otherOrdinaryIncome: otherIncome, spread: grossPreTaxSpread });
  const estimatedAmtTaxLiability = tax.extraTax;
  const netEquityGain = grossPreTaxSpread - estimatedAmtTaxLiability;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Employee Stock Option (ISO/NSO) Strike & Tax Solver"
        description="Calculate cost to exercise vested startup stock options, Fair Market Value (FMV) spread, and estimated AMT tax liability."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TaxYearSelect years={SELECTABLE_OPTION_TAX_YEARS} value={taxYear} onChange={setTaxYear} />
          <InputField
            label="Vested Options to Exercise"
            value={vestedOptionsCount}
            onValueChange={(val) => setVestedOptionsCount(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
          />
          <InputField
            label="Option Grant Strike Price ($)"
            value={strikePrice}
            onValueChange={(val) => setStrikePrice(Math.max(0.01, Number(val) || 0))}
            type="number"
            min={0.01}
            step={0.1}
            prefix="$"
          />
          <InputField
            label="Current 409A / FMV ($)"
            value={fairMarketValueFmv}
            onValueChange={(val) => setFairMarketValueFmv(Math.max(0.01, Number(val) || 0))}
            type="number"
            min={0.01}
            step={0.5}
            prefix="$"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="space-y-1.5 w-full">
            <label htmlFor="option-type" className="block text-xs font-semibold text-slate-700">Option Type</label>
            <select id="option-type" value={optionType} onChange={(e) => setOptionType(e.target.value as 'iso' | 'nso')} className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:border-indigo-600 focus:ring-indigo-600/10 transition-all font-sans">
              <option value="iso">ISO (incentive: AMT applies)</option>
              <option value="nso">NSO (non-qualified: ordinary income)</option>
            </select>
          </div>
          <div className="space-y-1.5 w-full">
            <label htmlFor="option-filing-status" className="block text-xs font-semibold text-slate-700">Tax Filing Status</label>
            <select id="option-filing-status" value={filingStatus} onChange={(e) => setFilingStatus(e.target.value as FilingStatus)} className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:border-indigo-600 focus:ring-indigo-600/10 transition-all font-sans">
              <option value="single">Single</option>
              <option value="married">Married filing jointly</option>
              <option value="head_of_household">Head of household</option>
            </select>
          </div>
          <InputField
            label="Your Other Income ($/yr)"
            value={otherIncome}
            onValueChange={(val) => setOtherIncome(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
            helpText="Salary and other ordinary income, excluding this exercise."
          />
        </div>

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <ResultCard
            title="Exercise Cash Required"
            value={`$${totalExerciseCost.toLocaleString()}`}
            subtitle="Out-of-pocket strike price purchase"
            variant="light"
          />
          <ResultCard
            title="Pre-Tax Spread Value"
            value={`$${grossPreTaxSpread.toLocaleString()}`}
            subtitle="FMV minus exercise cost"
            variant="indigo"
          />
          <ResultCard
            title={optionType === 'iso' ? `Estimated ${taxYear} AMT` : "Extra Federal Income Tax"}
            value={`$${estimatedAmtTaxLiability.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
            subtitle={optionType === 'iso' ? "Alternative minimum tax above your regular tax" : "Spread taxed as ordinary income"}
            variant="light"
          />
          <ResultCard
            title="Net Paper Gain"
            value={`$${netEquityGain.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle="Spread minus the federal tax estimated here"
            variant="indigo"
          />
        </div>
        <p className="mt-4 text-xs text-slate-500">{taxYear} federal estimate ({taxYear === 2027 ? 'IRS Rev. Proc. 2026-35' : 'IRS Rev. Proc. 2025-32'}, Form 6251). Not modelled: capital gains rates, AMT credit, itemised deductions, state tax, FICA on NSO spread. Educational estimate, not tax advice.</p>
      </div>
    </div>
  );
};
