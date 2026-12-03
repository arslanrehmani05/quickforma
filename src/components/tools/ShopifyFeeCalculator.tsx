import React, { useState } from 'react';
import { ResetButton } from '../common/ResetButton';
import { ShoppingBag } from 'lucide-react';
import { RateSourceNote } from '../ui/RateSourceNote';
import { fmt, usd } from '../../utils/formatNumber';

type PlanId = 'basic' | 'shopify' | 'advanced';

// Shopify US online card rates with Shopify Payments, monthly billing (shopify.com/pricing, checked 2026-12-03):
// Basic $39/mo 2.9% + 30c, Grow $105/mo 2.7% + 30c, Advanced $399/mo 2.5% + 30c. Annual billing lowers the plan fee
// (29 / 79 / 299). Third-party gateway fee when not using Shopify Payments: 2% / 1% / 0.6%.
// The internal id 'shopify' is the plan Shopify now calls "Grow".
const PLAN_RATES: Record<PlanId, { label: string; monthlyFee: number; cardRatePct: number; fixedFee: number; thirdPartyPct: number }> = {
  basic: { label: 'Basic', monthlyFee: 39, cardRatePct: 2.9, fixedFee: 0.3, thirdPartyPct: 2 },
  shopify: { label: 'Grow', monthlyFee: 105, cardRatePct: 2.7, fixedFee: 0.3, thirdPartyPct: 1 },
  advanced: { label: 'Advanced', monthlyFee: 399, cardRatePct: 2.5, fixedFee: 0.3, thirdPartyPct: 0.6 },
};

const inputClass = 'w-full p-2.5 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-black text-sm text-zinc-900 font-semibold';

export const ShopifyFeeCalculator: React.FC = () => {
  const [revenue, setRevenue] = useState<number>(5000);
  const [orders, setOrders] = useState<number>(100);
  const [plan, setPlan] = useState<PlanId>('shopify');
  const [useShopifyPayments, setUseShopifyPayments] = useState<boolean>(true);
  const [monthlyFee, setMonthlyFee] = useState<number>(PLAN_RATES.shopify.monthlyFee);
  const [cardRatePct, setCardRatePct] = useState<number>(PLAN_RATES.shopify.cardRatePct);
  const [fixedFee, setFixedFee] = useState<number>(PLAN_RATES.shopify.fixedFee);
  const [thirdPartyPct, setThirdPartyPct] = useState<number>(PLAN_RATES.shopify.thirdPartyPct);

  const selectPlan = (id: PlanId) => {
    const p = PLAN_RATES[id];
    setPlan(id);
    setMonthlyFee(p.monthlyFee);
    setCardRatePct(p.cardRatePct);
    setFixedFee(p.fixedFee);
    setThirdPartyPct(p.thirdPartyPct);
  };

  const safe = (n: number) => (Number.isFinite(n) ? Math.max(0, n) : 0);
  const monthlyPlanFee = safe(monthlyFee);
  const processingFee = safe(revenue) * (safe(cardRatePct) / 100) + safe(orders) * safe(fixedFee);
  const thirdPartyFee = useShopifyPayments ? 0 : safe(revenue) * (safe(thirdPartyPct) / 100);
  const totalFees = monthlyPlanFee + processingFee + thirdPartyFee;
  const netRevenue = Math.max(0, safe(revenue) - totalFees);
  const effectiveFeePercentage = revenue > 0 ? (totalFees / revenue) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-2 font-bold text-zinc-900 text-lg">
            <ShoppingBag className="w-5 h-5" />
            <span>Shopify Fee Calculator</span>
          </div>
          <ResetButton onReset={() => { setRevenue(5000); setOrders(100); selectPlan('shopify'); setUseShopifyPayments(true); }} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="shopify-fee-calculator-field-1" className="block text-xs font-semibold text-zinc-700 mb-1.5">Monthly Sales Revenue ($)</label>
            <input id="shopify-fee-calculator-field-1" type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="shopify-fee-calculator-field-2" className="block text-xs font-semibold text-zinc-700 mb-1.5">Monthly Orders Count</label>
            <input id="shopify-fee-calculator-field-2" type="number" value={orders} onChange={(e) => setOrders(Number(e.target.value))} className={inputClass} />
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-zinc-700 mb-1.5">Shopify Plan (fills in the rates below)</span>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(PLAN_RATES) as PlanId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => selectPlan(id)}
                aria-pressed={plan === id}
                className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all ${
                  plan === id ? 'bg-black text-white border-black' : 'bg-white text-zinc-700 border-zinc-200 hover:border-black'
                }`}
              >
                {PLAN_RATES[id].label} (${PLAN_RATES[id].monthlyFee}/mo)
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label htmlFor="shopify-fee-calculator-field-3" className="block text-xs font-semibold text-zinc-700 mb-1.5">Plan Fee ($/mo)</label>
            <input id="shopify-fee-calculator-field-3" type="number" step="1" value={monthlyFee} onChange={(e) => setMonthlyFee(Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="shopify-fee-calculator-field-4" className="block text-xs font-semibold text-zinc-700 mb-1.5">Card Rate (%)</label>
            <input id="shopify-fee-calculator-field-4" type="number" step="0.1" value={cardRatePct} onChange={(e) => setCardRatePct(Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="shopify-fee-calculator-field-5" className="block text-xs font-semibold text-zinc-700 mb-1.5">Per-Order Fee ($)</label>
            <input id="shopify-fee-calculator-field-5" type="number" step="0.05" value={fixedFee} onChange={(e) => setFixedFee(Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="shopify-fee-calculator-field-6" className="block text-xs font-semibold text-zinc-700 mb-1.5">Third-Party Fee (%)</label>
            <input id="shopify-fee-calculator-field-6" type="number" step="0.1" value={thirdPartyPct} onChange={(e) => setThirdPartyPct(Number(e.target.value))} className={inputClass} />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
            <input type="checkbox" checked={useShopifyPayments} onChange={(e) => setUseShopifyPayments(e.target.checked)} className="w-4 h-4 rounded border-zinc-300 text-black focus:ring-black" />
            <span>Using Shopify Payments (no third-party gateway fee)</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-100">
          <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-1">
            <span className="text-xs font-semibold text-zinc-500">Total Shopify Fees</span>
            <div className="text-xl font-extrabold text-black">{usd(totalFees)}</div>
            <span className="text-[11px] text-zinc-500 font-mono">{effectiveFeePercentage.toFixed(2)}% of sales</span>
          </div>
          <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-1">
            <span className="text-xs font-semibold text-zinc-500">Net Take-Home Revenue</span>
            <div className="text-xl font-extrabold text-black">{usd(netRevenue)}</div>
            <span className="text-[11px] text-zinc-500 font-mono">After all transaction fees</span>
          </div>
          <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-1">
            <span className="text-xs font-semibold text-zinc-500">Processing Fee Breakdown</span>
            <div className="text-sm font-bold text-zinc-900">{usd(processingFee)} Card Fees</div>
            <span className="text-[11px] text-zinc-500 font-mono">${fmt(monthlyPlanFee)}/mo plan fee{thirdPartyFee > 0 ? ` + ${usd(thirdPartyFee)} gateway fee` : ''}</span>
          </div>
        </div>

        <RateSourceNote
          checked="2026-12-03"
          sources={[{ label: "Shopify's pricing page", url: 'https://www.shopify.com/pricing' }]}
          note="Plan fees shown are for monthly billing; paying yearly lowers them. Card rates are Shopify's starting online rates and can be higher for some cards."
        />
      </div>
    </div>
  );
};
