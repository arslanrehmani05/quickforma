import React, { useState } from "react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResetButton } from "../common/ResetButton";
import { usd } from '../../utils/formatNumber';

/**
 * Compares per-unit profit across three sales channels: your own online store, a marketplace and wholesale.
 * Every fee is an input the visitor enters from their own contracts, so the tool does not depend on any platform's fee schedule.
 */
const DEFAULTS = {
  retailPrice: 65,
  cogs: 18,
  storeProcessingPct: 3,
  storeProcessingFixed: 0.3,
  storeShipping: 7.5,
  marketplaceCommissionPct: 15,
  marketplaceFulfillment: 6.2,
  wholesaleDiscountPct: 50,
  wholesalePacking: 1,
};

export const OmnichannelChannelMarginCompare: React.FC = () => {
  const [v, setV] = useState(DEFAULTS);
  const set = (k: keyof typeof DEFAULTS, min = 0, max = Infinity) => (val: string | number) =>
    setV((p) => ({ ...p, [k]: Math.min(max, Math.max(min, Number(val) || 0)) }));

  const price = v.retailPrice;
  // Channel 1: own online store
  const storeFees = price * (v.storeProcessingPct / 100) + v.storeProcessingFixed;
  const storeProfit = price - v.cogs - storeFees - v.storeShipping;
  // Channel 2: marketplace
  const marketplaceFees = price * (v.marketplaceCommissionPct / 100) + v.marketplaceFulfillment;
  const marketplaceProfit = price - v.cogs - marketplaceFees;
  // Channel 3: wholesale
  const wholesalePrice = price * (1 - v.wholesaleDiscountPct / 100);
  const wholesaleProfit = wholesalePrice - v.cogs - v.wholesalePacking;

  const channels = [
    { name: 'Your online store', revenue: price, profit: storeProfit, lines: [`Payment processing: ${usd(storeFees)}`, `Pick, pack & ship: ${usd(v.storeShipping)}`] },
    { name: 'Marketplace', revenue: price, profit: marketplaceProfit, lines: [`Commission (${v.marketplaceCommissionPct}%): ${usd(price * v.marketplaceCommissionPct / 100)}`, `Fulfillment fee: ${usd(v.marketplaceFulfillment)}`] },
    { name: 'Wholesale', revenue: wholesalePrice, profit: wholesaleProfit, lines: [`Wholesale price: ${usd(wholesalePrice)}`, `Packing per unit: ${usd(v.wholesalePacking)}`] },
  ].map((c) => ({ ...c, margin: c.revenue > 0 ? (c.profit / c.revenue) * 100 : 0 }));
  const bestProfit = Math.max(...channels.map((c) => c.profit));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Online Store vs Marketplace vs Wholesale Margin Comparison"
        description="Compare profit per unit across your own online store, a marketplace and wholesale, using the fees from your own contracts."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Retail price ($)" value={v.retailPrice} onValueChange={set('retailPrice', 0)} type="number" min={0} prefix="$" />
          <InputField label="Cost per unit (COGS) ($)" value={v.cogs} onValueChange={set('cogs', 0)} type="number" min={0} prefix="$" />
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-bold text-slate-900">Your online store</legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField label="Payment processing (%)" value={v.storeProcessingPct} onValueChange={set('storeProcessingPct', 0, 100)} type="number" min={0} max={100} step={0.1} suffix="%" />
            <InputField label="Fixed fee per order ($)" value={v.storeProcessingFixed} onValueChange={set('storeProcessingFixed', 0)} type="number" min={0} step={0.01} prefix="$" />
            <InputField label="Pick, pack & ship ($)" value={v.storeShipping} onValueChange={set('storeShipping', 0)} type="number" min={0} prefix="$" />
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-bold text-slate-900">Marketplace</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Commission / referral fee (%)" value={v.marketplaceCommissionPct} onValueChange={set('marketplaceCommissionPct', 0, 100)} type="number" min={0} max={100} step={0.1} suffix="%" />
            <InputField label="Fulfillment fee per unit ($)" value={v.marketplaceFulfillment} onValueChange={set('marketplaceFulfillment', 0)} type="number" min={0} prefix="$" />
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-bold text-slate-900">Wholesale</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Wholesale discount off retail (%)" value={v.wholesaleDiscountPct} onValueChange={set('wholesaleDiscountPct', 0, 100)} type="number" min={0} max={100} suffix="%" />
            <InputField label="Packing cost per unit ($)" value={v.wholesalePacking} onValueChange={set('wholesalePacking', 0)} type="number" min={0} prefix="$" />
          </div>
        </fieldset>

        <p className="text-xs text-slate-500 leading-relaxed">The defaults are examples only. Enter the rates from your own payment processor, marketplace and wholesale agreements.</p>
        <div className="flex justify-end">
          <ResetButton onReset={() => setV(DEFAULTS)} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {channels.map((c) => {
          const best = c.profit === bestProfit && c.profit > 0;
          return (
            <div key={c.name} className={`bg-white rounded-xl p-5 shadow-xs space-y-3 ${best ? 'border-2 border-indigo-300' : 'border border-slate-200'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-bold text-slate-900">{c.name}</h4>
                {best && <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded">Most profit per unit</span>}
              </div>
              <div className={`text-2xl font-bold ${c.profit < 0 ? 'text-rose-600' : best ? 'text-indigo-600' : 'text-slate-900'}`}>{usd(c.profit)}</div>
              <p className="text-xs text-slate-500 font-medium">Profit per unit ({c.margin.toFixed(1)}% margin on {usd(c.revenue)})</p>
              <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                {c.lines.map((l) => <div key={l}>{l}</div>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
