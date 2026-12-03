import React, { useState } from "react";
import { Briefcase, DollarSign, FileText, ShieldAlert } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { calculateSelfEmploymentTax, CURRENT_SE_TAX_YEAR, SELECTABLE_SE_TAX_YEARS, type SeTaxYear } from '../../utils/calculators/selfEmploymentTax';
import { TaxYearSelect } from '../ui/TaxYearSelect';
import { fmt, usd } from '../../utils/formatNumber';

export const SideHustleTaxCalculator: React.FC = () => {
  const [gross1099Income, setGross1099Income] = useState<number>(36000);
  const [deductibleBusinessExpenses, setDeductibleBusinessExpenses] = useState<number>(6500);
  const [regularW2MarginalTaxRate, setRegularW2MarginalTaxRate] = useState<number>(22); // 22% bracket
  const [stateIncomeTaxRate, setStateIncomeTaxRate] = useState<number>(5.0);
  const [otherSocialSecurityWages, setOtherSocialSecurityWages] = useState<number>(0);
  const [taxYear, setTaxYear] = useState<SeTaxYear>(CURRENT_SE_TAX_YEAR);

  const handleReset = () => {
    setTaxYear(CURRENT_SE_TAX_YEAR);
    setGross1099Income(36000);
    setDeductibleBusinessExpenses(6500);
    setRegularW2MarginalTaxRate(22);
    setStateIncomeTaxRate(5.0);
    setOtherSocialSecurityWages(0);
  };

  const netScheduleCProfit = Math.max(0, gross1099Income - deductibleBusinessExpenses);
  // Schedule SE (2026): 92.35% of net profit; 12.4% Social Security only up to the wage base ($184,500) LESS Social Security wages already earned
  // at a regular job; 2.9% Medicare with no limit; Additional Medicare Tax (Form 8959) on high combined income. See utils/calculators/selfEmploymentTax.ts
  const se = calculateSelfEmploymentTax({ netProfit: netScheduleCProfit, otherSocialSecurityWages, taxYear });
  const selfEmploymentTax = se.seTax;
  // Deduct half of SE tax (Schedule 1 line 15) from income tax; the Additional Medicare Tax is not deductible
  const adjustedNetForIncomeTax = Math.max(0, netScheduleCProfit - se.deductibleHalf);
  const federalIncomeTax = adjustedNetForIncomeTax * (regularW2MarginalTaxRate / 100);
  const stateIncomeTax = adjustedNetForIncomeTax * (stateIncomeTaxRate / 100);
  const totalTaxLiability = selfEmploymentTax + se.additionalMedicareTax + federalIncomeTax + stateIncomeTax;
  const netTakeHomeAfterTaxes = netScheduleCProfit - totalTaxLiability;
  const effectiveTaxRate = netScheduleCProfit > 0 ? (totalTaxLiability / netScheduleCProfit) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Self-Employment Schedule C Side Hustle Tax Estimator"
        description="Estimate 1099 freelance taxes, Schedule SE self-employment tax (Social Security and Medicare, 2026 or 2027 rules), business expense write-offs, and net earnings."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <TaxYearSelect years={SELECTABLE_SE_TAX_YEARS} value={taxYear} onChange={setTaxYear} />
          <InputField
            label="Gross 1099 Revenue ($)"
            value={gross1099Income}
            onValueChange={(val) => setGross1099Income(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
          />
          <InputField
            label="Deductible Business Expenses ($)"
            value={deductibleBusinessExpenses}
            onValueChange={(val) => setDeductibleBusinessExpenses(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
          />
          <InputField
            label="Regular Federal Tax Bracket (%)"
            value={regularW2MarginalTaxRate}
            onValueChange={(val) => setRegularW2MarginalTaxRate(Math.min(45, Math.max(0, Number(val) || 0)))}
            type="number"
            min={0}
            suffix="%"
          />
          <InputField
            label="State Income Tax Rate (%)"
            value={stateIncomeTaxRate}
            onValueChange={(val) => setStateIncomeTaxRate(Math.min(15, Math.max(0, Number(val) || 0)))}
            type="number"
            min={0}
            step={0.5}
            suffix="%"
          />
          <InputField
            label="Social Security Wages From Your Regular Job ($)"
            value={otherSocialSecurityWages}
            onValueChange={(val) => setOtherSocialSecurityWages(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
            helpText={`W-2 box 3. These use up the $${(taxYear === 2027 ? 192300 : 184500).toLocaleString()} Social Security limit first.`}
          />
        </div>

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <ResultCard
            title="Total Tax Reserve Required"
            value={`$${totalTaxLiability.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle={`${effectiveTaxRate.toFixed(1)}% total effective tax rate`}
            variant="light"
          />
          <ResultCard
            title="Self-Employment Tax"
            value={`$${selfEmploymentTax.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle={se.additionalMedicareTax > 0 ? `Schedule SE + $${se.additionalMedicareTax.toLocaleString(undefined, { maximumFractionDigits: 0 })} Additional Medicare Tax` : "Social Security & Medicare (Schedule SE)"}
            variant="light"
          />
          <ResultCard
            title="Net Take-Home Profit"
            value={`$${netTakeHomeAfterTaxes.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle={`${usd((netTakeHomeAfterTaxes / 12), 0)}/month in your pocket`}
            variant="indigo"
          />
          <ResultCard
            title="Quarterly Estimated Tax"
            value={`$${(totalTaxLiability / 4).toLocaleString(undefined, { maximumFractionDigits: 0 })}/qtr`}
            subtitle="Recommended IRS 1040-ES payment"
            variant="light"
          />
        </div>
      </div>
    </div>
  );
};
