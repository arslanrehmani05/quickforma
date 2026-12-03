import React, { useState } from "react";
import { ShoppingBag, CreditCard, Percent, DollarSign } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { RateSourceNote } from "../ui/RateSourceNote";
import { fmt, usd } from '../../utils/formatNumber';

export const KlarnaAfterpayFeeCalculator: React.FC = () => {
  const [provider, setProvider] = useState<string>("klarna");
  const [orderValue, setOrderValue] = useState<number>(140);
  const [monthlyVolume, setMonthlyVolume] = useState<number>(25000);
  const [productCost, setProductCost] = useState<number>(45);
  const [ratePct, setRatePct] = useState<number>(5.99);
  const [fixedFee, setFixedFee] = useState<number>(0.30);

  const handleReset = () => {
    selectProvider("klarna");
    setOrderValue(140);
    setMonthlyVolume(25000);
    setProductCost(45);
  };

  // BNPL merchant rates are negotiated per contract; these defaults are commonly cited US upper rates (checked 2026-12-03 against
  // third-party comparisons, e.g. Merchant Maverick and Wise): Klarna 5.99% + $0.30, Afterpay up to 6% + $0.30, Affirm 5.99%, Sezzle 6% + $0.30.
  const providerRates: Record<string, { name: string; pct: number; fixed: number }> = {
    klarna: { name: "Klarna Merchant Fee", pct: 5.99, fixed: 0.30 },
    afterpay: { name: "Afterpay Merchant Fee", pct: 6.00, fixed: 0.30 },
    affirm: { name: "Affirm Merchant Fee", pct: 5.99, fixed: 0.00 },
    sezzle: { name: "Sezzle Merchant Fee", pct: 6.00, fixed: 0.30 }
  };

  function selectProvider(id: string) {
    const r = providerRates[id] || providerRates["klarna"];
    setProvider(id);
    setRatePct(r.pct);
    setFixedFee(r.fixed);
  }
  const feePerOrder = (orderValue * (ratePct / 100)) + fixedFee;
  const netPayout = Math.max(0, orderValue - feePerOrder);
  const effectiveFeePercent = orderValue > 0 ? (feePerOrder / orderValue) * 100 : 0;
  const netProfitPerOrder = netPayout - productCost;
  const netMarginPercent = orderValue > 0 ? (netProfitPerOrder / orderValue) * 100 : 0;

  const estimatedMonthlyOrders = orderValue > 0 ? monthlyVolume / orderValue : 0;
  const totalMonthlyFees = estimatedMonthlyOrders * feePerOrder;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Buy Now Pay Later (BNPL) Merchant Fee Solver"
        description="Estimate BNPL merchant fees, effective rates and net margins for Klarna, Afterpay, Affirm and Sezzle."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
        <div>
          <label htmlFor="klarna-afterpay-fee-calculator-field-1" className="block text-xs font-semibold text-slate-700 mb-1">BNPL Provider (fills in a typical rate)</label>
          <select id="klarna-afterpay-fee-calculator-field-1"
            value={provider}
            onChange={(e) => selectProvider(e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 focus:outline-indigo-500 font-medium"
          >
            <option value="klarna">Klarna (5.99% + $0.30)</option>
            <option value="afterpay">Afterpay (6.00% + $0.30)</option>
            <option value="affirm">Affirm (5.99% flat)</option>
            <option value="sezzle">Sezzle (6.00% + $0.30)</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Merchant Rate (%)" value={ratePct} onValueChange={(val) => setRatePct(Math.max(0, Number(val) || 0))} type="number" min={0} step={0.01} suffix="%" />
          <InputField label="Fixed Fee per Order ($)" value={fixedFee} onValueChange={(val) => setFixedFee(Math.max(0, Number(val) || 0))} type="number" min={0} step={0.05} prefix="$" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Average Order Value ($)"
            value={orderValue}
            onValueChange={(val) => setOrderValue(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
            prefix="$"
          />
          <InputField
            label="Product Cost / COGS ($)"
            value={productCost}
            onValueChange={(val) => setProductCost(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
          />
          <InputField
            label="Estimated Monthly BNPL Volume ($)"
            value={monthlyVolume}
            onValueChange={(val) => setMonthlyVolume(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
          />
        </div>

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ResultCard
          title="Fee Per Order"
          value={`${usd(feePerOrder)}`}
          subtitle={`${effectiveFeePercent.toFixed(2)}% effective`}
          variant="indigo"
        />
        <ResultCard
          title="Net Payout Received"
          value={`${usd(netPayout)}`}
          subtitle="Deposit into bank"
          variant="light"
        />
        <ResultCard
          title="Net Profit Per Unit"
          value={`${usd(netProfitPerOrder)}`}
          subtitle={`${netMarginPercent.toFixed(1)}% margin`}
          variant="light"
        />
        <ResultCard
          title="Monthly Total Fees"
          value={`$${totalMonthlyFees.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtitle={`${Math.round(estimatedMonthlyOrders)} orders/mo`}
          variant="light"
        />
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h4 className="font-semibold text-slate-800">BNPL Conversion Economics</h4>
        <p className="text-slate-600">
          BNPL fees are often around 6% compared with about 2.9% + $0.30 for standard card processing. Providers say BNPL can raise order values and conversion; it pays off only if those extra sales cover the roughly 3-point fee difference.
        </p>
        <RateSourceNote
          checked="2026-12-03"
          sources={[
            { label: 'Merchant Maverick', url: 'https://www.merchantmaverick.com/klarna-for-business' },
            { label: 'Wise', url: 'https://wise.com/us/blog/klarna-vs-affirm-for-business' },
          ]}
          note="BNPL providers set merchant rates per contract and most do not publish a US rate card, so use the rate in your agreement."
        />

      </div>
    </div>
  );
};
