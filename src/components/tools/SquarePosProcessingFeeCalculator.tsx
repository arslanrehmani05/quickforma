import React, { useState } from "react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { RateSourceNote } from "../ui/RateSourceNote";
import { fmt, usd } from '../../utils/formatNumber';

// Square US processing rates (Square fees help page and NerdWallet's 2026 Square guide, checked 2026-12-03):
// in person 2.6% + 15c; online 3.3% + 30c on the Free plan, 2.9% + 30c on Plus and Premium; manually keyed or card on file 3.5% + 15c.
const RATES: Record<string, { name: string; pct: number; fixed: number }> = {
  in_person: { name: "In-Person (Tap / Chip / Swipe)", pct: 2.6, fixed: 0.15 },
  online_free: { name: "Online / Invoices (Free plan)", pct: 3.3, fixed: 0.30 },
  online_plus: { name: "Online / Invoices (Plus or Premium plan)", pct: 2.9, fixed: 0.30 },
  keyed: { name: "Manually Keyed / Card on File", pct: 3.5, fixed: 0.15 },
};

export const SquarePosProcessingFeeCalculator: React.FC = () => {
  const [transactionType, setTransactionType] = useState<string>("in_person");
  const [ratePct, setRatePct] = useState<number>(RATES.in_person.pct);
  const [fixedFee, setFixedFee] = useState<number>(RATES.in_person.fixed);
  const [ticketSize, setTicketSize] = useState<number>(42.50);
  const [monthlySales, setMonthlySales] = useState<number>(18000);

  const selectType = (type: string) => {
    const r = RATES[type] || RATES.in_person;
    setTransactionType(type);
    setRatePct(r.pct);
    setFixedFee(r.fixed);
  };

  const handleReset = () => {
    selectType("in_person");
    setTicketSize(42.50);
    setMonthlySales(18000);
  };

  const feePerTransaction = (ticketSize * (ratePct / 100)) + fixedFee;
  const netDeposit = Math.max(0, ticketSize - feePerTransaction);
  const effectiveRate = ticketSize > 0 ? (feePerTransaction / ticketSize) * 100 : 0;

  const transactionCount = ticketSize > 0 ? monthlySales / ticketSize : 0;
  const totalMonthlyFees = transactionCount * feePerTransaction;
  const netMonthlyRevenue = monthlySales - totalMonthlyFees;

  // Saving from taking the card in person instead of keying it in, at the default rates for the same ticket size.
  const keyedFee = ticketSize * (RATES.keyed.pct / 100) + RATES.keyed.fixed;
  const inPersonFee = ticketSize * (RATES.in_person.pct / 100) + RATES.in_person.fixed;
  const monthlyKeyedSaving = transactionCount * (keyedFee - inPersonFee);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Square Point of Sale In-Person vs Online Fee"
        description="Calculate Square processing fees per sale and per month for in-person, online and keyed-in card payments."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
        <div>
          <label htmlFor="square-pos-processing-fee-calculator-field-1" className="block text-xs font-semibold text-slate-700 mb-1">Square Transaction Method (fills in the rate)</label>
          <select id="square-pos-processing-fee-calculator-field-1"
            value={transactionType}
            onChange={(e) => selectType(e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 focus:outline-indigo-500 font-medium"
          >
            {Object.entries(RATES).map(([id, r]) => (
              <option key={id} value={id}>{r.name} — {r.pct}% + ${r.fixed.toFixed(2)}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Processing Rate (%)"
            value={ratePct}
            onValueChange={(val) => setRatePct(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            step={0.1}
            suffix="%"
          />
          <InputField
            label="Fixed Fee per Sale ($)"
            value={fixedFee}
            onValueChange={(val) => setFixedFee(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            step={0.05}
            prefix="$"
          />
          <InputField
            label="Average Ticket / Order Size ($)"
            value={ticketSize}
            onValueChange={(val) => setTicketSize(Math.max(0.5, Number(val) || 0))}
            type="number"
            min={0.5}
            prefix="$"
          />
          <InputField
            label="Total Monthly Sales ($)"
            value={monthlySales}
            onValueChange={(val) => setMonthlySales(Math.max(0, Number(val) || 0))}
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
          title="Square Fee Per Sale"
          value={`${usd(feePerTransaction)}`}
          subtitle={`${ratePct}% + $${fixedFee.toFixed(2)}`}
          variant="indigo"
        />
        <ResultCard
          title="Net Take-Home / Sale"
          value={`${usd(netDeposit)}`}
          subtitle={`${effectiveRate.toFixed(2)}% effective fee`}
          variant="light"
        />
        <ResultCard
          title="Monthly Processing Fee"
          value={`$${totalMonthlyFees.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtitle={`${Math.round(transactionCount)} transactions`}
          variant="light"
        />
        <ResultCard
          title="Net Monthly Payout"
          value={`$${netMonthlyRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtitle="Net bank deposits"
          variant="light"
        />
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h4 className="font-semibold text-slate-800">Processing Cost Optimization</h4>
        <p className="text-slate-600">
          At the default rates, taking the card in person (2.6% + $0.15) instead of keying it in (3.5% + $0.15) saves 0.9% of each sale. On ${monthlySales.toLocaleString()} in monthly sales that is about <strong className="text-slate-800">${monthlyKeyedSaving.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong> a month.
        </p>
        <RateSourceNote
          checked="2026-12-03"
          sources={[
            { label: "Square's fees help page", url: 'https://squareup.com/help/us/en/article/5068-what-are-square-s-fees' },
            { label: "NerdWallet's 2026 Square fees guide", url: 'https://www.nerdwallet.com/article/small-business/square-fees' },
          ]}
          note="Square's rates depend on your plan; your Square Dashboard shows the rates that apply to you."
        />
      </div>
    </div>
  );
};
