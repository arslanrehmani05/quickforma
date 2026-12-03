import { FeeRatesPanel } from '../ui/FeeRatesPanel';
import React, { useState } from "react";
import { ShoppingBag, DollarSign, Percent } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { fmt, usd } from '../../utils/formatNumber';

export const WalmartMarketplaceFeeCalculator: React.FC = () => {
  const [salePrice, setSalePrice] = useState<number>(45.00);
  const [shippingCharged, setShippingCharged] = useState<number>(0.00);
  const [itemCost, setItemCost] = useState<number>(14.50);
  const [category, setCategory] = useState<string>("apparel");
  const [wfsFulfillmentFee, setWfsFulfillmentFee] = useState<number>(4.25); // Walmart Fulfillment Services fee

  const safeSalePrice = Math.max(0, salePrice);
  const safeShipping = Math.max(0, shippingCharged);
  const safeCost = Math.max(0, itemCost);
  const safeWfs = Math.max(0, wfsFulfillmentFee);

  const totalRevenue = safeSalePrice + safeShipping;

  // Walmart US referral fees (Walmart Marketplace Learn "Referral fee schedule for contract categories", updated 2026-03-09,
  // read 2026-12-03). The tiers set ONE rate for the whole total sales price (item + shipping) by price band:
  // Apparel 5% up to $15, 10% over $15 to $20, 15% over $20; Beauty, Health & Personal Care 8% up to $10, 15% above;
  // Grocery 8% up to $15, 15% above; Consumer Electronics 8%; Personal Computers 6%; Automotive & Powersports 12%;
  // Home, Toys and Everything Else 15%.
  const categoryRate = (rev: number, cat: string): number => {
    switch (cat) {
      case "electronics": return 8;
      case "computers": return 6;
      case "auto": return 12;
      case "beauty_tiered": return rev <= 10 ? 8 : 15;
      case "grocery_tiered": return rev <= 15 ? 8 : 15;
      case "apparel": return rev <= 15 ? 5 : rev <= 20 ? 10 : 15;
      case "other":
      default: return 15;
    }
  };
  const [rateOverride, setRateOverride] = useState<number | null>(null);
  const calculateReferralFee = (rev: number, cat: string) => {
    if (rev <= 0) return { fee: 0, effectiveRate: 0 };
    const rate = rateOverride ?? categoryRate(rev, cat);
    return { fee: rev * (rate / 100), effectiveRate: rate };
  };

  const { fee: referralFee, effectiveRate } = calculateReferralFee(totalRevenue, category);
  const totalFees = referralFee + safeWfs;
  const netProfit = totalRevenue - safeCost - totalFees;
  const netMarginPct = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const roiPct = safeCost > 0 ? (netProfit / safeCost) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <ToolHeader
            icon={ShoppingBag}
            title="Walmart Marketplace Fee & WFS Net Profit Calculator"
            description="Calculate Walmart referral fees by category, WFS fulfillment fees, net margin and ROI per unit."
          />
          <ResetButton onReset={() => {
            setSalePrice(45.00);
            setShippingCharged(0.00);
            setItemCost(14.50);
            setCategory("apparel");
            setRateOverride(null);
            setWfsFulfillmentFee(4.25);
          }} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <InputField
            label="Listing Price ($)"
            type="number"
            min={0}
            step="0.01"
            value={salePrice}
            onChange={(e) => setSalePrice(Math.max(0, Number(e.target.value)))}
          />
          <InputField
            label="Shipping Charged ($)"
            type="number"
            min={0}
            step="0.01"
            value={shippingCharged}
            onChange={(e) => setShippingCharged(Math.max(0, Number(e.target.value)))}
          />
          <InputField
            label="Landed COGS ($)"
            type="number"
            min={0}
            step="0.01"
            value={itemCost}
            onChange={(e) => setItemCost(Math.max(0, Number(e.target.value)))}
          />
          <div>
            <label htmlFor="walmart-marketplace-fee-calculator-field-1" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Referral Category
            </label>
            <select id="walmart-marketplace-fee-calculator-field-1"
              value={category}
              onChange={(e) => { setCategory(e.target.value); setRateOverride(null); }}
              className="w-full text-xs font-semibold px-2 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="apparel">Apparel & Accessories (5% / 10% / 15% by price)</option>
              <option value="electronics">Consumer Electronics (8%)</option>
              <option value="computers">Personal Computers (6%)</option>
              <option value="auto">Automotive & Powersports (12%)</option>
              <option value="beauty_tiered">Beauty / Personal Care (8% &lt;=$10, 15% &gt;$10)</option>
              <option value="grocery_tiered">Grocery (8% &lt;=$15, 15% &gt;$15)</option>
              <option value="other">Home, Toys & Everything Else (15%)</option>
            </select>
          </div>
          <InputField
            label="WFS / Postage Fee ($)"
            type="number"
            min={0}
            step="0.01"
            value={wfsFulfillmentFee}
            onChange={(e) => setWfsFulfillmentFee(Math.max(0, Number(e.target.value)))}
          />
        </div>

        <ResultCard variant="dark" title="Unit Economics Breakdown">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
            <div className="bg-white/10 p-4 rounded-2xl border border-white/10">
              <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold">Net Profit / Unit</span>
              <p className={`text-4xl font-extrabold mt-1 ${netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {usd(netProfit)}
              </p>
              <span className="text-[11px] text-slate-300 mt-1 block">After all Walmart deductions</span>
            </div>

            <div className="bg-white/10 p-4 rounded-2xl border border-white/10">
              <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold">Net Profit Margin</span>
              <p className="text-4xl font-extrabold text-white mt-1">{netMarginPct.toFixed(1)}%</p>
              <span className="text-[11px] text-slate-300 mt-1 block">Net profit / total revenue</span>
            </div>

            <div className="bg-white/10 p-4 rounded-2xl border border-white/10">
              <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold">Total Walmart Fees</span>
              <p className="text-4xl font-extrabold text-amber-300 mt-1">{usd(totalFees)}</p>
              <span className="text-[11px] text-slate-300 mt-1 block">Ref ({usd(referralFee)}) + WFS ({usd(wfsFulfillmentFee)})</span>
            </div>

            <div className="bg-white/10 p-4 rounded-2xl border border-white/10 flex flex-col justify-center">
              <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold">Return on Investment</span>
              <p className="text-2xl font-bold text-indigo-300 mt-1">{roiPct.toFixed(1)}% ROI</p>
              <span className="text-[11px] text-slate-300 mt-1 block">Profit / Inventory COGS</span>
            </div>
          </div>
        </ResultCard>
      </div>
      <FeeRatesPanel
        fields={[
          { label: 'Referral Rate (%)', value: effectiveRate, onChange: (v: number) => setRateOverride(v), step: 0.5, suffix: '%' },
        ]}
        checked="2026-12-03"
        sources={[{ label: "Walmart's referral fee schedule", url: 'https://marketplacelearn.walmart.com/guides/Selling%20on%20Walmart/Referral-fee-schedule-for-contract-categories' }]}
        note='The rate fills in from the category and total price; Seller Center shows the category Walmart assigned to your item.'
      />
    </div>
  );
};
