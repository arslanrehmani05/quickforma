import { FeeRatesPanel } from '../ui/FeeRatesPanel';
import React, { useState } from "react";
import { ShoppingBag, DollarSign, Percent } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { fmt, usd } from '../../utils/formatNumber';

export const MercariSellerFeeCalculator: React.FC = () => {
  const [salePrice, setSalePrice] = useState<number>(45.0);
  const [itemCost, setItemCost] = useState<number>(18.0);
  const [shippingPaidBySeller, setShippingPaidBySeller] = useState<number>(4.99);
  const [directDepositFee, setDirectDepositFee] = useState<number>(0); // cash-out fee: Direct Deposit 0, Instant Pay 3
  // Mercari US fees (help center "Fees on Mercari", updated 2026-10-23, read 2026-12-03): 10% selling fee on the item price
  // plus any buyer-paid shipping for listings created or updated on or after 2025-01-06; no separate seller processing fee;
  // Direct Deposit is free per completed deposit (2 dollars only if a deposit fails); Instant Pay costs 3 dollars per cash-out.
  // This tool models the seller-pays-shipping case, so buyer-paid shipping is 0 and the fee base is the item price.
  const [sellingFeePct, setSellingFeePct] = useState<number>(10);
  const sellingFee = Math.max(0, salePrice) * (sellingFeePct / 100);
  const grossProceeds = Math.max(0, salePrice - sellingFee - shippingPaidBySeller);
  const netEarnings = grossProceeds - directDepositFee - itemCost;
  const netMarginPct = salePrice > 0 ? ((netEarnings / salePrice) * 100).toFixed(1) : "0.0";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <ToolHeader
            icon={ShoppingBag}
            title="Mercari Marketplace Seller Fee & Payout Solver"
            description="Calculate Mercari's 10% selling fee, seller-paid shipping, cash-out fees and your net profit."
          />
          <ResetButton onReset={() => {
            setSalePrice(45.0); setItemCost(18.0); setShippingPaidBySeller(4.99); setDirectDepositFee(0);
          }} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <InputField
            label="Listing Sale Price ($)"
            type="number"
            step={0.5}
            value={salePrice}
            onChange={(e) => setSalePrice(Number(e.target.value))}
            min={0}
          />
          <InputField
            label="Item Inventory Cost ($)"
            type="number"
            step={0.5}
            value={itemCost}
            onChange={(e) => setItemCost(Number(e.target.value))}
            min={0}
          />
          <InputField
            label="Seller Shipping Prepaid ($)"
            type="number"
            step={0.1}
            value={shippingPaidBySeller}
            onChange={(e) => setShippingPaidBySeller(Number(e.target.value))}
            min={0}
          />
          <InputField
            label="Cash-Out Fee ($): $0 Direct Deposit, $3 Instant Pay"
            type="number"
            step={0.5}
            value={directDepositFee}
            onChange={(e) => setDirectDepositFee(Number(e.target.value))}
            min={0}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ResultCard
            variant="light"
            title="Net Take-Home Profit"
            value={`${usd(netEarnings)}`}
            subtitle={`Net margin: ${netMarginPct}%`}
          />
          <ResultCard
            variant="light"
            title="Mercari Payout Balance"
            value={`${usd((grossProceeds - directDepositFee))}`}
            subtitle="After the 10% fee, shipping and cash-out; before item cost"
          />
          <ResultCard
            variant="light"
            title="Mercari Fees & Shipping"
            value={`${usd((sellingFee + shippingPaidBySeller + directDepositFee))}`}
            subtitle={`${sellingFeePct}% selling fee ${usd(sellingFee)} + shipping + cash-out`}
          />
        </div>
      </div>
      <FeeRatesPanel
        fields={[
          { label: 'Selling Fee (%)', value: sellingFeePct, onChange: setSellingFeePct, step: 0.5, suffix: '%' },
        ]}
        checked="2026-12-03"
        sources={[{ label: "Mercari's Fees on Mercari help page", url: 'https://www.mercari.com/us/help_center/article/169/' }]}
      />
    </div>
  );
};
