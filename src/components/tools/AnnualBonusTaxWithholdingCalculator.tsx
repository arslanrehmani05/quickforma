import React, { useState } from "react";
import { FileText, DollarSign, Award, Shield } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { bonusWithholding, SELECTABLE_BONUS_YEARS, type BonusYear } from "../../utils/calculators/bonusWithholding";
import { TaxYearSelect } from "../ui/TaxYearSelect";

export const AnnualBonusTaxWithholdingCalculator: React.FC = () => {
  const [grossBonusAmount, setGrossBonusAmount] = useState<number>(15000);
  const [stateSupplementalTaxRate, setStateSupplementalTaxRate] = useState<number>(6.0); // 6% state
  const [ytdWages, setYtdWages] = useState<number>(0); // wages already paid this year (drives the Social Security cap)
  const [ytdSupplemental, setYtdSupplemental] = useState<number>(0); // earlier bonuses this year (drives the $1 million rule)
  const [taxYear, setTaxYear] = useState<BonusYear>(2026);

  const handleReset = () => {
    setTaxYear(2026);
    setGrossBonusAmount(15000);
    setStateSupplementalTaxRate(6.0);
    setYtdWages(0);
    setYtdSupplemental(0);
  };

  // 2026 withholding (IRS Pub 15 (2026)): 22% flat on supplemental wages, 37% on the part above $1,000,000 for the year; Social Security stops at the $184,500 wage base;
  // Additional Medicare 0.9% on wages above $200,000. See src/utils/calculators/bonusWithholding.ts.
  const w = bonusWithholding({ taxYear, bonus: grossBonusAmount, stateRatePercent: stateSupplementalTaxRate, ytdWages, ytdSupplemental });
  const federalSupplementalWithholding = w.federal;
  const socialSecurityTax = w.socialSecurity;
  const medicareTax = w.medicare + w.additionalMedicare;
  const stateWithholding = w.state;
  const netTakeHomeBonus = w.net;
  const effectiveBonusTaxRate = w.effectiveRatePercent;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Annual Bonus Supplemental 22% Tax Withholding Solver"
        description="Estimate net take-home pay from annual corporate performance bonuses after IRS 22% flat supplemental withholding and FICA."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TaxYearSelect years={SELECTABLE_BONUS_YEARS} value={taxYear} onChange={setTaxYear} />
          <InputField
            label="Gross Bonus Award ($)"
            value={grossBonusAmount}
            onValueChange={(val) => setGrossBonusAmount(Math.max(100, Number(val) || 0))}
            type="number"
            min={100}
            prefix="$"
          />
          <InputField
            label="State Supplemental Tax Rate (%)"
            value={stateSupplementalTaxRate}
            onValueChange={(val) => setStateSupplementalTaxRate(Math.min(15, Math.max(0, Number(val) || 0)))}
            type="number"
            min={0}
            step={0.1}
            suffix="%"
          />
          <InputField
            label="Wages Already Paid This Year ($)"
            value={ytdWages}
            onValueChange={(val) => setYtdWages(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
            helpText={`Before this bonus. Social Security stops at $${(taxYear === 2027 ? 192300 : 184500).toLocaleString()} of wages.`}
          />
          <InputField
            label="Bonuses Already Paid This Year ($)"
            value={ytdSupplemental}
            onValueChange={(val) => setYtdSupplemental(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
            helpText="Supplemental wages above $1,000,000 are withheld at 37%."
          />
        </div>

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <ResultCard
            title="Gross Bonus Award"
            value={`$${grossBonusAmount.toLocaleString()}`}
            subtitle="Pre-tax corporate award"
            variant="light"
          />
          <ResultCard
            title={w.federal37 > 0 ? "Federal Tax (22% / 37%)" : "Federal Tax (Flat 22%)"}
            value={`-$${federalSupplementalWithholding.toLocaleString()}`}
            subtitle="IRS supplemental statutory deduction"
            variant="light"
          />
          <ResultCard
            title="FICA & State Taxes"
            value={`-$${(socialSecurityTax + medicareTax + stateWithholding).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle={`Social Security (to $${(taxYear === 2027 ? 192300 : 184500).toLocaleString()}), Medicare + state`}
            variant="light"
          />
          <ResultCard
            title="Net Take-Home Bonus"
            value={`$${netTakeHomeBonus.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subtitle={`${(100 - effectiveBonusTaxRate).toFixed(1)}% net retention`}
            variant="indigo"
          />
        </div>
      </div>
    </div>
  );
};
