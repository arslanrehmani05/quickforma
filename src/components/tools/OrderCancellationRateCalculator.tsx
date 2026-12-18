import React, { useState } from "react";
import { XCircle, AlertTriangle, ShieldCheck, DollarSign } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { fmt, usd } from '../../utils/formatNumber';

export const OrderCancellationRateCalculator: React.FC = () => {
  const [totalOrdersPlaced, setTotalOrdersPlaced] = useState<number>(4500);
  const [sellerCancelled, setSellerCancelled] = useState<number>(48); // Out of stock / pricing error
  const [buyerCancelled, setBuyerCancelled] = useState<number>(95); // Buyer changed mind
  const [avgOrderValue, setAvgOrderValue] = useState<number>(68.00);
  // Both depend on the visitor's own marketplace policy and payment processor, so they are inputs with example defaults.
  const [cancelLimitPct, setCancelLimitPct] = useState<number>(2.5);
  const [lostFeePerOrder, setLostFeePerOrder] = useState<number>(0.30);

  const handleReset = () => {
    setTotalOrdersPlaced(4500);
    setSellerCancelled(48);
    setBuyerCancelled(95);
    setAvgOrderValue(68.00);
    setCancelLimitPct(2.5);
    setLostFeePerOrder(0.30);
  };

  const sellerCancellationRate = totalOrdersPlaced > 0 ? (sellerCancelled / totalOrdersPlaced) * 100 : 0;
  const totalCancellationRate = totalOrdersPlaced > 0 ? ((sellerCancelled + buyerCancelled) / totalOrdersPlaced) * 100 : 0;
  const lostGrossRevenue = (sellerCancelled + buyerCancelled) * avgOrderValue;
  // Fixed processing fee that is not returned when a paid order is canceled (enter your processor's figure).
  const nonRefundableFeesWasted = (sellerCancelled + buyerCancelled) * lostFeePerOrder;

  // Seller-fault cancellations measured against the limit set by your marketplace (enter your own).
  const withinLimit = sellerCancellationRate < cancelLimitPct;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Order Defect Rate & Cancellation Risk Solver"
        description="Calculate seller-fault and total cancellation rates, the revenue they cost, and whether you are within your marketplace's cancellation limit."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Total Orders Received"
            value={totalOrdersPlaced}
            onValueChange={(val) => setTotalOrdersPlaced(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
          />
          <InputField
            label="Average Order Value ($)"
            value={avgOrderValue}
            onValueChange={(val) => setAvgOrderValue(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
            prefix="$"
          />
          <InputField
            label="Seller-Initiated Cancellations (Out-of-Stock)"
            value={sellerCancelled}
            onValueChange={(val) => setSellerCancelled(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
          />
          <InputField
            label="Buyer-Requested Cancellations"
            value={buyerCancelled}
            onValueChange={(val) => setBuyerCancelled(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
          />
          <InputField
            label="Your Marketplace's Seller Cancellation Limit (%)"
            value={cancelLimitPct}
            onValueChange={(val) => setCancelLimitPct(Math.min(100, Math.max(0, Number(val) || 0)))}
            type="number"
            min={0}
            max={100}
            step={0.1}
            suffix="%"
          />
          <InputField
            label="Fee Not Refunded per Canceled Order ($)"
            value={lostFeePerOrder}
            onValueChange={(val) => setLostFeePerOrder(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            step={0.01}
            prefix="$"
          />
        </div>
        <p className="mt-3 text-xs text-slate-500">Defaults are examples. Check your marketplace's current performance policy and your payment processor's refund terms, and enter your own figures.</p>

        <div className="mt-6 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ResultCard
          title="Seller Cancel Rate"
          value={`${sellerCancellationRate.toFixed(2)}%`}
          subtitle={`Your limit: under ${fmt(cancelLimitPct)}%`}
          variant="indigo"
        />
        <ResultCard
          title="Against Your Limit"
          value={withinLimit ? "Within limit" : "Over limit"}
          subtitle={withinLimit ? `Below your ${fmt(cancelLimitPct)}% limit` : `Above your ${fmt(cancelLimitPct)}% limit`}
          variant="light"
        />
        <ResultCard
          title="Lost Gross Revenue"
          value={usd(lostGrossRevenue, 0)}
          subtitle={`${sellerCancelled + buyerCancelled} canceled sales`}
          variant="light"
        />
        <ResultCard
          title="Processor Fees Lost"
          value={usd(-nonRefundableFeesWasted)}
          subtitle={`${sellerCancelled + buyerCancelled} orders × ${usd(lostFeePerOrder)}`}
          variant="light"
        />
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h3 className="font-semibold text-slate-800">What this means</h3>
        <p className="text-slate-600">
          Your seller-fault cancellation rate is <strong className="text-slate-800">{sellerCancellationRate.toFixed(2)}%</strong>. {withinLimit ? `That is under the ${fmt(cancelLimitPct)}% limit you entered.` : `That is above the ${fmt(cancelLimitPct)}% limit you entered. Marketplaces can review or restrict accounts that stay above their limit, so reduce out-of-stock cancellations first.`}
        </p>
        <p className="text-slate-600">
          Counting buyer-requested cancellations as well, your <strong className="text-slate-800">total cancellation rate</strong> is <strong className="text-slate-800">{totalCancellationRate.toFixed(2)}%</strong> ({sellerCancelled + buyerCancelled} of {totalOrdersPlaced} orders). Only the seller-fault rate counts against the limit above.
        </p>
      </div>
    </div>
  );
};
