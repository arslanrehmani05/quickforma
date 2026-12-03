import { RateSourceNote } from '../ui/RateSourceNote';
import React, { useState } from "react";
import { ShoppingBag, DollarSign, Percent } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { ebayFinalValueFee } from "../../utils/calculators/ebayFees";
import { fmt, usd } from '../../utils/formatNumber';

export const EbayFinalValueFeeCalculator: React.FC = () => {
  const [itemPrice, setItemPrice] = useState<number>(85);
  const [shippingCharged, setShippingCharged] = useState<number>(10);
  const [itemCost, setItemCost] = useState<number>(30);
  const [actualShippingCost, setActualShippingCost] = useState<number>(8.5);
  const [promotedRate, setPromotedRate] = useState<number>(3); // 3%
  const [salesTax, setSalesTax] = useState<number>(0); // sales tax eBay collects on the order: part of eBay's fee base, not seller revenue
  const [isTopRated, setIsTopRated] = useState<boolean>(false); // assumed 10% discount: NOT confirmed on eBay's fee page, so it is off by default

  const totalOrderPaid = (itemPrice || 0) + (shippingCharged || 0);
  // eBay US "most categories" schedule as read on eBay's fee page 2026-11-21: 13.6% up to $7,500 + 2.35% above, plus $0.30 (order <= $10) or $0.40 (order > $10).
  // See src/utils/calculators/ebayFees.ts for the source, date and what is not modeled (category exceptions, surcharges).
  // eBay's fee base is the total amount of the sale: item + shipping + any sales tax eBay collects (source: ebayFees.ts).
  let finalValueFee = ebayFinalValueFee(totalOrderPaid + Math.max(0, salesTax || 0)).total;
  if (isTopRated) {
    finalValueFee *= 0.90; // optional 10% discount: NOT confirmed on eBay's fee page; kept as an explicit user toggle
  }

  const promotedFee = totalOrderPaid * ((promotedRate || 0) / 100);
  const totalEbayFees = finalValueFee + promotedFee;

  const totalSellerCosts = (itemCost || 0) + (actualShippingCost || 0) + totalEbayFees;
  const netProfit = totalOrderPaid - totalSellerCosts;
  const netMargin = totalOrderPaid > 0 ? (netProfit / totalOrderPaid) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <ToolHeader
            icon={ShoppingBag}
            title="eBay Seller Fee & Store Subscription Profit"
            description="Calculate eBay Final Value Fees (FVF), promoted ad fees, and clean seller take-home profit margins."
          />
          <ResetButton onReset={() => {
            setItemPrice(85);
            setShippingCharged(10);
            setItemCost(30);
            setActualShippingCost(8.5);
            setPromotedRate(3);
            setSalesTax(0);
            setIsTopRated(false);
          }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Item Selling Price ($)" type="number" prefix="$" value={itemPrice} onChange={(e) => setItemPrice(Number(e.target.value))} />
              <InputField label="Shipping Charged to Buyer ($)" type="number" prefix="$" value={shippingCharged} onChange={(e) => setShippingCharged(Number(e.target.value))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Product Cost (COGS) ($)" type="number" prefix="$" value={itemCost} onChange={(e) => setItemCost(Number(e.target.value))} />
              <InputField label="Actual Shipping & Label ($)" type="number" prefix="$" value={actualShippingCost} onChange={(e) => setActualShippingCost(Number(e.target.value))} />
            </div>
            <InputField label="Sales Tax Collected by eBay ($)" type="number" prefix="$" min={0} value={salesTax} onChange={(e) => setSalesTax(Number(e.target.value))} helpText="eBay charges its fee on the sale total including sales tax it collects. Enter 0 if unsure; the tax itself is not your revenue." />
            <InputField label="Promoted Listings Ad Rate (%)" type="number" suffix="%" value={promotedRate} onChange={(e) => setPromotedRate(Number(e.target.value))} />
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="topRatedCheck"
                checked={isTopRated}
                onChange={(e) => setIsTopRated(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 accent-indigo-600"
              />
              <label htmlFor="topRatedCheck" className="text-xs font-semibold text-slate-700">Assume a 10% Top Rated discount on fees (unconfirmed: eBay's published fee page does not list it, so this is off by default)</label>
            </div>
          </div>

          <div className="space-y-4">
            <ResultCard variant="dark" title="eBay Sale Economics">
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Net Take-Home Profit</span>
                  <div className={`text-3xl sm:text-4xl font-extrabold ${netProfit >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {usd(netProfit)}
                  </div>
                  <p className="text-xs text-slate-400">
                    Net Profit Margin: <strong className="text-white">{netMargin.toFixed(1)}%</strong> of buyer payment ({usd(totalOrderPaid)}).
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[11px] text-slate-400 block">Total eBay Fees</span>
                    <span className="text-base font-bold text-white">{usd(totalEbayFees)}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[11px] text-slate-400 block">Final Value Fee (FVF)</span>
                    <span className="text-base font-bold text-white">{usd(finalValueFee)}</span>
                  </div>
                </div>
              </div>
            </ResultCard>
          </div>
        </div>
      </div>
      <RateSourceNote
        checked="2026-11-21"
        editable={false}
        sources={[{ label: "eBay's selling fees page", url: 'https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822' }]}
        note="Most categories: 13.6% of the total sale up to $7,500 plus $0.30 or $0.40 per order. Some categories and seller performance levels pay different rates; the promoted listing rate above is editable."
      />
    </div>
  );
};
