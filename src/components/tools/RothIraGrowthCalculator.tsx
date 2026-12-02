import React, { useState } from "react";
import { DollarSign, TrendingUp, PiggyBank, ShieldCheck } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { rothContributionLimit, CURRENT_ROTH_YEAR, SELECTABLE_ROTH_YEARS, type RothFilingStatus, type RothYear } from '../../utils/calculators/rothIra';
import { TaxYearSelect } from '../ui/TaxYearSelect';

export const RothIraGrowthCalculator: React.FC = () => {
  const [currentBalance, setCurrentBalance] = useState<number>(25000);
  const [annualContribution, setAnnualContribution] = useState<number>(7500); // 2026 IRS IRA limit (IR-2025-111)
  const [expectedAnnualReturnPercent, setExpectedAnnualReturnPercent] = useState<number>(8.0); // 8% S&P500
  const [investmentHorizonYears, setInvestmentHorizonYears] = useState<number>(25);
  const [age50OrOlder, setAge50OrOlder] = useState<boolean>(false);
  const [taxYear, setTaxYear] = useState<RothYear>(CURRENT_ROTH_YEAR);
  const [filingStatus, setFilingStatus] = useState<RothFilingStatus>('single');
  const [magi, setMagi] = useState<number>(0); // 0 = no income reduction
  const [taxableCompensation, setTaxableCompensation] = useState<number>(0); // 0 = not limited by compensation

  const handleReset = () => {
    setTaxYear(CURRENT_ROTH_YEAR);
    setCurrentBalance(25000);
    setAnnualContribution(7500);
    setAge50OrOlder(false);
    setFilingStatus('single');
    setMagi(0);
    setTaxableCompensation(0);
    setExpectedAnnualReturnPercent(8.0);
    setInvestmentHorizonYears(25);
  };

  // Contribution limit by age, income and compensation (IRS Publication 590-A Worksheet 2-2; 2026 figures). The projection uses the smaller of what you enter and what is allowed.
  const rothLimit = rothContributionLimit({ year: taxYear, age50OrOlder, filingStatus, magi, taxableCompensation });
  const effectiveContribution = Math.min(annualContribution, rothLimit.limit);
  const limitNotice = annualContribution > rothLimit.limit
    ? `Your ${rothLimit.year} Roth IRA limit is $${rothLimit.limit.toLocaleString()}${rothLimit.status === 'not_allowed' ? ' (income too high to contribute directly)' : rothLimit.status === 'reduced' ? ' (reduced because of your income)' : rothLimit.limitedByCompensation ? ' (limited by your taxable compensation)' : ''}. The projection uses $${rothLimit.limit.toLocaleString()}.`
    : null;
  const r = expectedAnnualReturnPercent / 100;
  // Compound future value = PV * (1+r)^t + PMT * [((1+r)^t - 1) / r]
  const futureBalanceFromCurrent = currentBalance * Math.pow(1 + r, investmentHorizonYears);
  const futureBalanceFromContributions = r > 0 ? effectiveContribution * ((Math.pow(1 + r, investmentHorizonYears) - 1) / r) : effectiveContribution * investmentHorizonYears;
  const totalFutureBalance = futureBalanceFromCurrent + futureBalanceFromContributions;
  const totalPrincipalContributed = currentBalance + (effectiveContribution * investmentHorizonYears);
  const totalTaxFreeEarnings = Math.max(0, totalFutureBalance - totalPrincipalContributed);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Tax-Free Roth IRA Compound Interest Growth Solver"
        description="Forecast tax-free Roth IRA growth, compound interest accumulation, and lifetime tax-free retirement wealth."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <TaxYearSelect years={SELECTABLE_ROTH_YEARS} value={taxYear} onChange={setTaxYear} />
          <InputField
            label="Current Roth IRA Balance ($)"
            value={currentBalance}
            onValueChange={(val) => setCurrentBalance(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
          />
          <InputField
            label="Annual Contribution ($/yr)"
            value={annualContribution}
            onValueChange={(val) => setAnnualContribution(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
            helpText={`${rothLimit.year} limit for you: $${rothLimit.limit.toLocaleString()}`}
          />
          <InputField
            label="Expected Annual Return (%)"
            value={expectedAnnualReturnPercent}
            onValueChange={(val) => setExpectedAnnualReturnPercent(Math.min(25, Math.max(0.1, Number(val) || 0)))}
            type="number"
            min={0.1}
            step={0.5}
            suffix="%"
          />
          <InputField
            label="Investment Horizon (Years)"
            value={investmentHorizonYears}
            onValueChange={(val) => setInvestmentHorizonYears(Math.min(50, Math.max(1, Number(val) || 0)))}
            type="number"
            min={1}
            max={50}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="space-y-1.5 w-full">
            <label htmlFor="roth-filing-status" className="block text-xs font-semibold text-slate-700">Tax Filing Status</label>
            <select
              id="roth-filing-status"
              value={filingStatus}
              onChange={(e) => setFilingStatus(e.target.value as RothFilingStatus)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:border-indigo-600 focus:ring-indigo-600/10 transition-all font-sans"
            >
              <option value="single">Single / Head of household</option>
              <option value="married_joint">Married filing jointly</option>
              <option value="married_separate_lived_together">Married filing separately (lived with spouse)</option>
            </select>
          </div>
          <InputField
            label="Modified AGI for Roth ($, optional)"
            value={magi}
            onValueChange={(val) => setMagi(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
            helpText="Leave 0 to ignore the income phase-out."
          />
          <InputField
            label="Taxable Compensation ($/yr, optional)"
            value={taxableCompensation}
            onValueChange={(val) => setTaxableCompensation(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
            helpText="Leave 0 for no compensation limit."
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pb-3">
            <input type="checkbox" checked={age50OrOlder} onChange={(e) => setAge50OrOlder(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
            Age 50 or older (catch-up)
          </label>
        </div>
        {limitNotice && <p role="status" className="mt-3 text-xs text-amber-700 font-medium">{limitNotice}</p>}

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <ResultCard
            title="Total Roth IRA Wealth"
            value={`$${totalFutureBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle={`At age in ${investmentHorizonYears} years`}
            variant="indigo"
          />
          <ResultCard
            title="Tax-Free Growth Gain"
            value={`$${totalTaxFreeEarnings.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle="100% tax-free compound interest"
            variant="indigo"
          />
          <ResultCard
            title="Total Cash Contributed"
            value={`$${totalPrincipalContributed.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle="Your out-of-pocket contributions"
            variant="light"
          />
          <ResultCard
            title="Growth Multiple"
            value={`${(totalPrincipalContributed > 0 ? totalFutureBalance / totalPrincipalContributed : 0).toFixed(1)}x`}
            subtitle="Wealth created per dollar saved"
            variant="light"
          />
        </div>
      </div>
    </div>
  );
};
