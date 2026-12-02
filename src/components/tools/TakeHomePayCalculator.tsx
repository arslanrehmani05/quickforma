import React, { useState } from "react";
import { DollarSign, ShieldCheck, Wallet, Receipt } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { calculateTakeHome } from '../../utils/calculators/takeHomePay';
import { CURRENT_TAX_YEAR, type TaxYear } from '../../utils/calculators/payrollTax';
import { TaxYearSelect } from '../ui/TaxYearSelect';

export const TakeHomePayCalculator: React.FC = () => {
  const [grossSalary, setGrossSalary] = useState<number>(85000);
  const [payFrequency, setPayFrequency] = useState<"biweekly" | "monthly" | "weekly" | "semimonthly">("biweekly");
  const [stateTaxRate, setStateTaxRate] = useState<number>(4.5);
  const [preTaxDeductions, setPreTaxDeductions] = useState<number>(4000);
  const [taxYear, setTaxYear] = useState<TaxYear>(CURRENT_TAX_YEAR);

  const {
    federalTax: fedTax, socialSecurityTax, medicareTax, stateTax, annualNetTakeHome,
    netPerPaycheck, grossPerPaycheck, effectiveTaxRate,
  } = calculateTakeHome({ grossSalary, payFrequency, stateTaxRate, preTaxDeductions, taxYear });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <ToolHeader
            icon={Receipt}
            title="Take-Home Pay & Paycheck Tax Estimator"
            description="Estimate federal withholding, Social Security, Medicare, state tax, and exact net take-home pay per paycheck."
          />
          <ResetButton onReset={() => {
            setGrossSalary(85000);
            setPayFrequency("biweekly");
            setStateTaxRate(4.5);
            setPreTaxDeductions(4000);
            setTaxYear(CURRENT_TAX_YEAR);
          }} />
        </div>

        <TaxYearSelect value={taxYear} onChange={setTaxYear} />

        <div className="flex gap-2 p-1.5 bg-slate-100 rounded-xl max-w-md">
          {(["biweekly", "monthly", "semimonthly", "weekly"] as const).map((freq) => (
            <button
              key={freq}
              onClick={() => setPayFrequency(freq)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all ${
                payFrequency === freq ? "bg-indigo-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {freq}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <InputField
              label="Gross Annual Salary ($)"
              type="number"
              prefix="$"
              value={grossSalary}
              onChange={(e) => setGrossSalary(Number(e.target.value))}
            />
            <InputField
              label="State Income Tax Rate (%)"
              type="number"
              suffix="%"
              value={stateTaxRate}
              onChange={(e) => setStateTaxRate(Number(e.target.value))}
              helpText="Set 0% for states without income tax (TX, FL, WA, etc.)"
            />
            <InputField
              label="Annual Pre-Tax Deductions (401k, HSA, Medical) ($)"
              type="number"
              prefix="$"
              value={preTaxDeductions}
              onChange={(e) => setPreTaxDeductions(Number(e.target.value))}
            />
          </div>

          <div className="space-y-4">
            <ResultCard variant="dark" title="Take-Home Pay Summary">
              <div className="space-y-4">
                <div className="bg-white/10 p-4 rounded-2xl border border-white/10 text-center">
                  <div className="text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Net Take-Home Pay ({payFrequency})
                  </div>
                  <div className="text-4xl font-extrabold text-emerald-400">
                    ${netPerPaycheck.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    Gross Pay: ${grossPerPaycheck.toLocaleString(undefined, { maximumFractionDigits: 0 })} | Effective Tax: {effectiveTaxRate.toFixed(1)}%
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                    <span className="text-slate-400">Federal Tax (yr):</span>
                    <p className="text-white font-bold text-sm mt-0.5">${fedTax.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                    <span className="text-slate-400">State Tax (yr):</span>
                    <p className="text-white font-bold text-sm mt-0.5">${stateTax.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                    <span className="text-slate-400">FICA (SS & Medicare):</span>
                    <p className="text-white font-bold text-sm mt-0.5">${(socialSecurityTax + medicareTax).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                    <span className="text-slate-400">Annual Net Total:</span>
                    <p className="text-emerald-300 font-bold text-sm mt-0.5">${annualNetTakeHome.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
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
