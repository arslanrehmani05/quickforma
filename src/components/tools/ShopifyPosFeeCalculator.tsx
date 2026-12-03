import React, { useState } from "react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { RateSourceNote } from "../ui/RateSourceNote";
import { fmt, usd } from '../../utils/formatNumber';

// Shopify Payments US in-person card rates (shopify.com/pricing, checked 2026-12-03; Shopify lists these as starting rates):
// Basic 2.6% + 10c, Grow 2.5% + 10c, Advanced 2.4% + 10c. POS Pro: $89 per location per month (monthly billing).
// The internal id 'shopify' is the plan Shopify now calls "Grow".
const PLAN_RATES: Record<string, { name: string; rate: number; fixed: number }> = {
  basic: { name: "Basic", rate: 2.6, fixed: 0.10 },
  shopify: { name: "Grow", rate: 2.5, fixed: 0.10 },
  advanced: { name: "Advanced", rate: 2.4, fixed: 0.10 },
};

export const ShopifyPosFeeCalculator: React.FC = () => {
  const [monthlyRetailSales, setMonthlyRetailSales] = useState<number>(35000);
  const [avgTicketSize, setAvgTicketSize] = useState<number>(55.00);
  const [planTier, setPlanTier] = useState<string>("shopify");
  const [cardRate, setCardRate] = useState<number>(PLAN_RATES.shopify.rate);
  const [fixedFee, setFixedFee] = useState<number>(PLAN_RATES.shopify.fixed);
  const [posProCount, setPosProCount] = useState<number>(1);
  const [posProPrice, setPosProPrice] = useState<number>(89);

  const selectPlan = (tier: string) => {
    const p = PLAN_RATES[tier] || PLAN_RATES.shopify;
    setPlanTier(tier);
    setCardRate(p.rate);
    setFixedFee(p.fixed);
  };

  const handleReset = () => {
    setMonthlyRetailSales(35000);
    setAvgTicketSize(55.00);
    selectPlan("shopify");
    setPosProCount(1);
    setPosProPrice(89);
  };

  const transactionCount = avgTicketSize > 0 ? monthlyRetailSales / avgTicketSize : 0;
  const processingFees = monthlyRetailSales * (cardRate / 100) + transactionCount * fixedFee;
  const posSoftwareFee = posProCount * posProPrice;
  const totalMonthlyCost = processingFees + posSoftwareFee;
  const effectiveFeePercent = monthlyRetailSales > 0 ? (totalMonthlyCost / monthlyRetailSales) * 100 : 0;
  const saving01 = monthlyRetailSales * 0.001;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Shopify POS In-Person Card Rate Solver"
        description="Calculate Shopify POS in-person card fees and POS Pro subscription costs for your retail sales."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
        <div>
          <label htmlFor="shopify-pos-fee-calculator-field-1" className="block text-xs font-semibold text-slate-700 mb-1">Shopify Plan (fills in the card rate)</label>
          <select id="shopify-pos-fee-calculator-field-1"
            value={planTier}
            onChange={(e) => selectPlan(e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 focus:outline-indigo-500 font-medium"
          >
            {Object.entries(PLAN_RATES).map(([id, p]) => (
              <option key={id} value={id}>{p.name} ({p.rate}% + ${p.fixed.toFixed(2)} in person)</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Monthly Retail POS Sales ($)" value={monthlyRetailSales} onValueChange={(val) => setMonthlyRetailSales(Math.max(0, Number(val) || 0))} type="number" min={0} prefix="$" />
          <InputField label="Average Ticket / Receipt ($)" value={avgTicketSize} onValueChange={(val) => setAvgTicketSize(Math.max(1, Number(val) || 0))} type="number" min={1} prefix="$" />
          <InputField label="In-Person Card Rate (%)" value={cardRate} onValueChange={(val) => setCardRate(Math.max(0, Number(val) || 0))} type="number" min={0} step={0.1} suffix="%" />
          <InputField label="Fixed Fee per Sale ($)" value={fixedFee} onValueChange={(val) => setFixedFee(Math.max(0, Number(val) || 0))} type="number" min={0} step={0.05} prefix="$" />
          <InputField label="POS Pro Locations" value={posProCount} onValueChange={(val) => setPosProCount(Math.max(0, Number(val) || 0))} type="number" min={0} />
          <InputField label="POS Pro Price ($/location/mo)" value={posProPrice} onValueChange={(val) => setPosProPrice(Math.max(0, Number(val) || 0))} type="number" min={0} prefix="$" />
        </div>

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ResultCard title="Total Monthly POS Cost" value={`$${totalMonthlyCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} subtitle={`${effectiveFeePercent.toFixed(2)}% effective`} variant="indigo" />
        <ResultCard title="Card Fees" value={`$${processingFees.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} subtitle={`${cardRate}% + $${fixedFee.toFixed(2)} × ${Math.round(transactionCount)} sales`} variant="light" />
        <ResultCard title="POS Pro Software" value={`${usd(posSoftwareFee)}/mo`} subtitle={`${posProCount} store location(s)`} variant="light" />
        <ResultCard title="Take-Home Net Sales" value={`$${(monthlyRetailSales - totalMonthlyCost).toLocaleString(undefined, { maximumFractionDigits: 0 })}`} subtitle="Deposited in bank" variant="light" />
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h4 className="font-semibold text-slate-800">Plan Upgrade Check</h4>
        <p className="text-slate-600">
          Each plan step lowers the in-person rate by 0.1 percentage point, worth <strong className="text-slate-800">{usd(saving01)}</strong> a month on ${monthlyRetailSales.toLocaleString()} of sales. Compare that with the difference in monthly plan fees before upgrading for card rates alone.
        </p>
        <RateSourceNote
          checked="2026-12-03"
          sources={[{ label: "Shopify's pricing page", url: 'https://www.shopify.com/pricing' }]}
          note="Shopify lists in-person rates as starting rates; your admin shows the exact rate for your account."
        />
      </div>
    </div>
  );
};
