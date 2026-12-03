import { FeeRatesPanel } from '../ui/FeeRatesPanel';
import React, { useState } from 'react';
import { CopyButton } from '../common/CopyButton';
import { ResetButton } from '../common/ResetButton';
import { ShoppingCart } from 'lucide-react';
import { ToolSeoWrapper } from '../seo/ToolSeoWrapper';
import { ToolHeader } from '../ui/ToolHeader';
import { InputField } from '../ui/InputField';
import { ResultCard } from '../ui/ResultCard';
import { fmt, usd } from '../../utils/formatNumber';

export const EtsyFeeCalculator: React.FC = () => {
  const [listingPrice, setListingPrice] = useState<number>(45);
  const [shippingCharged, setShippingCharged] = useState<number>(5);
  const [itemCost, setItemCost] = useState<number>(12);
  const [useOffsiteAds, setUseOffsiteAds] = useState<boolean>(false);

  // Etsy Fee structure:
  // Listing Fee: $0.20
  // Transaction Fee: 6.5% of (Price + Shipping)
  // Payment Processing Fee: 3.0% + $0.25 (US standard)
  // Offsite Ads Fee: 15% optional
  const [listingFee, setListingFee] = useState<number>(0.20);
  const [transactionPct, setTransactionPct] = useState<number>(6.5);
  const [processingPct, setProcessingPct] = useState<number>(3);
  const [processingFixed, setProcessingFixed] = useState<number>(0.25);
  const [offsiteAdsPct, setOffsiteAdsPct] = useState<number>(15);
  const totalChargeable = listingPrice + shippingCharged;
  const transactionFee = totalChargeable * (transactionPct / 100);
  const processingFee = (totalChargeable * (processingPct / 100)) + processingFixed;
  const offsiteAdsFee = useOffsiteAds ? totalChargeable * (offsiteAdsPct / 100) : 0;

  const totalEtsyFees = listingFee + transactionFee + processingFee + offsiteAdsFee;
  const netProfit = Math.max(0, totalChargeable - totalEtsyFees - itemCost);
  const marginPct = totalChargeable > 0 ? (netProfit / totalChargeable) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-2 font-bold text-zinc-900 text-lg">
            <ShoppingCart className="w-5 h-5" />
            <span>Etsy Fee & Profit Calculator</span>
          </div>
          <ResetButton onReset={() => { setListingPrice(45); setShippingCharged(5); setItemCost(12); setUseOffsiteAds(false); }} />
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="etsy-fee-calculator-field-1" className="block text-xs font-semibold text-zinc-700 mb-1.5">Item Listing Price ($)</label>
            <input id="etsy-fee-calculator-field-1"
              type="number"
              value={listingPrice}
              onChange={(e) => setListingPrice(Number(e.target.value))}
              className="w-full p-2.5 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-black text-sm text-zinc-900 font-semibold"
            />
          </div>

          <div>
            <label htmlFor="etsy-fee-calculator-field-2" className="block text-xs font-semibold text-zinc-700 mb-1.5">Shipping Charged ($)</label>
            <input id="etsy-fee-calculator-field-2"
              type="number"
              value={shippingCharged}
              onChange={(e) => setShippingCharged(Number(e.target.value))}
              className="w-full p-2.5 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-black text-sm text-zinc-900 font-semibold"
            />
          </div>

          <div>
            <label htmlFor="etsy-fee-calculator-field-3" className="block text-xs font-semibold text-zinc-700 mb-1.5">Item Cost of Goods / COGS ($)</label>
            <input id="etsy-fee-calculator-field-3"
              type="number"
              value={itemCost}
              onChange={(e) => setItemCost(Number(e.target.value))}
              className="w-full p-2.5 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-black text-sm text-zinc-900 font-semibold"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useOffsiteAds}
              onChange={(e) => setUseOffsiteAds(e.target.checked)}
              className="w-4 h-4 rounded border-zinc-300 text-black focus:ring-black"
            />
            <span>Attributed to Etsy Offsite Ads (+15% fee)</span>
          </label>
        </div>

        {/* Outputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-100">
          <div className="p-4 bg-black text-white rounded-xl space-y-1 shadow-sm">
            <span className="text-xs font-semibold text-zinc-300">Net Profit</span>
            <div className="text-2xl font-extrabold">{usd(netProfit)}</div>
            <span className="text-[11px] text-zinc-400 font-mono">{marginPct.toFixed(1)}% profit margin</span>
          </div>

          <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-1">
            <span className="text-xs font-semibold text-zinc-500">Total Etsy Fees</span>
            <div className="text-xl font-bold text-zinc-900">{usd(totalEtsyFees)}</div>
            <span className="text-[11px] text-zinc-500 font-mono">6.5% txn + 3% payment + $0.45</span>
          </div>

          <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-1">
            <span className="text-xs font-semibold text-zinc-500">Gross Revenue</span>
            <div className="text-xl font-bold text-zinc-900">{usd(totalChargeable)}</div>
            <span className="text-[11px] text-zinc-500 font-mono">Price + shipping</span>
          </div>
        </div>
      </div>
      <FeeRatesPanel
        fields={[
          { label: 'Listing Fee ($)', value: listingFee, onChange: setListingFee, step: 0.05, prefix: '$' },
          { label: 'Transaction Fee (%)', value: transactionPct, onChange: setTransactionPct, step: 0.1, suffix: '%' },
          { label: 'Processing (%)', value: processingPct, onChange: setProcessingPct, step: 0.1, suffix: '%' },
          { label: 'Processing Fixed ($)', value: processingFixed, onChange: setProcessingFixed, step: 0.05, prefix: '$' },
          { label: 'Offsite Ads (%)', value: offsiteAdsPct, onChange: setOffsiteAdsPct, step: 1, suffix: '%' },
        ]}
        checked="2026-12-03"
        sources={[{ label: "Etsy's fees and payments policy", url: 'https://www.etsy.com/legal/fees/' }]}
        note='US Etsy Payments rate shown; Offsite Ads is 12% for sellers with $10,000 or more in yearly sales.'
      />
    </div>
  );
};
