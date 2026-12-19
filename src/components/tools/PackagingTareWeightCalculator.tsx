import React, { useState } from "react";
import { Scale, Package, DollarSign, Truck } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { fmt, usd } from '../../utils/formatNumber';

export const PackagingTareWeightCalculator: React.FC = () => {
  const [grossWeightPerPalletLb, setGrossWeightPerPalletLb] = useState<number>(1500);
  const [palletWoodWeightLb, setPalletWoodWeightLb] = useState<number>(45);
  const [cartonsTareWeightLb, setCartonsTareWeightLb] = useState<number>(80); // Cardboard + strapping + plastic wrap
  const [freightRatePerLb, setFreightRatePerLb] = useState<number>(1.10); // Freight rate per lb (default is an example; enter your carrier's rate)
  const [annualPalletsShipped, setAnnualPalletsShipped] = useState<number>(450);

  const handleReset = () => {
    setGrossWeightPerPalletLb(1500);
    setPalletWoodWeightLb(45);
    setCartonsTareWeightLb(80);
    setFreightRatePerLb(1.10);
    setAnnualPalletsShipped(450);
  };

  const totalTareWeightLb = palletWoodWeightLb + cartonsTareWeightLb;
  const netProductWeightLb = Math.max(0, grossWeightPerPalletLb - totalTareWeightLb);
  const tareWeightPercent = grossWeightPerPalletLb > 0 ? (totalTareWeightLb / grossWeightPerPalletLb) * 100 : 0;

  const tareFreightCostPerPallet = totalTareWeightLb * freightRatePerLb;
  const totalAnnualTareFreightCost = tareFreightCostPerPallet * annualPalletsShipped;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Gross vs Net Freight Shipping Tare Weight"
        description="Compute packaging tare weight percentages, empty packaging freight costs, and lightweight packaging savings."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputField
            label="Total Gross Pallet Weight (lb)"
            value={grossWeightPerPalletLb}
            onValueChange={(val) => setGrossWeightPerPalletLb(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
            suffix="lb"
          />
          <InputField
            label="Wooden Pallet Tare Weight (lb)"
            value={palletWoodWeightLb}
            onValueChange={(val) => setPalletWoodWeightLb(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            suffix="lb"
          />
          <InputField
            label="Boxes, Straps & Wrap Tare (lb)"
            value={cartonsTareWeightLb}
            onValueChange={(val) => setCartonsTareWeightLb(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            suffix="lb"
          />
          <InputField
            label="Freight Shipping Rate ($/lb)"
            value={freightRatePerLb}
            onValueChange={(val) => setFreightRatePerLb(Math.max(0, Number(val) || 0))}
            type="number"
            min={0}
            prefix="$"
          />
          <InputField
            label="Annual Pallets Shipped"
            value={annualPalletsShipped}
            onValueChange={(val) => setAnnualPalletsShipped(Math.max(1, Number(val) || 0))}
            type="number"
            min={1}
          />
        </div>

        <div className="mt-6 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ResultCard
          title="Annual Tare Freight Cost"
          value={`${usd(totalAnnualTareFreightCost, 0)}`}
          subtitle="Shipping cost on packaging"
          variant="indigo"
        />
        <ResultCard
          title="Tare Weight Ratio"
          value={`${tareWeightPercent.toFixed(1)}%`}
          subtitle={`${totalTareWeightLb} lb tare per pallet`}
          variant="light"
        />
        <ResultCard
          title="Net Product Weight"
          value={`${netProductWeightLb} lb`}
          subtitle="Pure saleable goods"
          variant="light"
        />
        <ResultCard
          title="Freight Paid / Pallet Tare"
          value={`${usd(tareFreightCostPerPallet)}`}
          subtitle="Packaging weight penalty"
          variant="light"
        />
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h3 className="font-semibold text-slate-800">Packaging Lightweighting Opportunity</h3>
        <p className="text-slate-600">
          Empty pallets and corrugated cardboard constitute <strong className="text-slate-800">{tareWeightPercent.toFixed(1)}% of the weight you ship</strong>. On {annualPalletsShipped} pallets, you spend <strong className="text-slate-800">{usd(totalAnnualTareFreightCost, 2)} per year</strong> transporting dead tare weight. Switching to lightweight composite pallets (saving 25 lb/pallet) would save <strong className="text-slate-800">{usd((25 * freightRatePerLb * annualPalletsShipped), 2)}</strong> annually.
        </p>
      </div>
    </div>
  );
};
