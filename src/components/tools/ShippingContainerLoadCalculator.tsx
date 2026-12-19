import React, { useState } from "react";
import { Box, Truck, Compass, Layers } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { InputField } from "../ui/InputField";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";

type Units = "us" | "metric";
const CM_PER_IN = 2.54, KG_PER_LB = 0.45359237, FT3_PER_M3 = 35.3146667;
const r3 = (n: number) => Math.round(n * 1000) / 1000; // keep enough decimals that switching units does not change the result

// Standard container specs, kept in metric (the way carriers publish them): internal volume CBM and max payload kg.
const containerSpecs: Record<string, { name: string; maxCbm: number; maxPayloadKg: number }> = {
  "20gp": { name: "20ft Standard Container", maxCbm: 33.2, maxPayloadKg: 25000 },
  "40gp": { name: "40ft Standard Container", maxCbm: 67.7, maxPayloadKg: 26500 },
  "40hc": { name: "40ft High Cube Container", maxCbm: 76.4, maxPayloadKg: 26500 },
};

export const ShippingContainerLoadCalculator: React.FC = () => {
  const [units, setUnits] = useState<Units>("us");
  const [containerType, setContainerType] = useState<string>("40hc");
  const [cartonLength, setCartonLength] = useState<number>(20); // in (US) or cm (metric)
  const [cartonWidth, setCartonWidth] = useState<number>(16);
  const [cartonHeight, setCartonHeight] = useState<number>(12);
  const [cartonWeight, setCartonWeight] = useState<number>(26); // lb (US) or kg (metric)
  const [totalCartons, setTotalCartons] = useState<number>(650);

  const us = units === "us";
  const handleReset = () => {
    setUnits("us");
    setContainerType("40hc");
    setCartonLength(20);
    setCartonWidth(16);
    setCartonHeight(12);
    setCartonWeight(26);
    setTotalCartons(650);
  };
  // Switching units converts what is already typed, so the same carton stays the same carton.
  const switchUnits = (next: Units) => {
    if (next === units) return;
    const toMetric = next === "metric";
    const len = (v: number) => r3(toMetric ? v * CM_PER_IN : v / CM_PER_IN);
    setCartonLength(len(cartonLength));
    setCartonWidth(len(cartonWidth));
    setCartonHeight(len(cartonHeight));
    setCartonWeight(r3(toMetric ? cartonWeight * KG_PER_LB : cartonWeight / KG_PER_LB));
    setUnits(next);
  };

  const selectedSpec = containerSpecs[containerType] || containerSpecs["40hc"];
  const lengthCm = us ? cartonLength * CM_PER_IN : cartonLength;
  const widthCm = us ? cartonWidth * CM_PER_IN : cartonWidth;
  const heightCm = us ? cartonHeight * CM_PER_IN : cartonHeight;
  const cartonKg = us ? cartonWeight * KG_PER_LB : cartonWeight;
  const cartonCbm = (lengthCm * widthCm * heightCm) / 1000000;
  const totalVolumeCbm = cartonCbm * totalCartons;
  const totalWeightKg = cartonKg * totalCartons;

  const volumeUtilization = (totalVolumeCbm / selectedSpec.maxCbm) * 100;
  const weightUtilization = (totalWeightKg / selectedSpec.maxPayloadKg) * 100;
  const theoreticalMaxCartons = Math.floor(selectedSpec.maxCbm / (cartonCbm > 0 ? cartonCbm : 1));

  const ft3 = (cbm: number) => cbm * FT3_PER_M3;
  const lb = (kg: number) => kg / KG_PER_LB;
  const num = (n: number, d = 0) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const optionLabel = (key: string) => {
    const sp = containerSpecs[key];
    const ftLabel = key === "20gp" ? "20ft Standard" : key === "40gp" ? "40ft Standard" : "40ft High Cube";
    return us ? `${ftLabel} (${num(ft3(sp.maxCbm))} cu ft / ${num(lb(sp.maxPayloadKg))} lb)` : `${ftLabel} (${sp.maxCbm} CBM / ${num(sp.maxPayloadKg)} kg)`;
  };
  const lenUnit = us ? "in" : "cm", wtUnit = us ? "lb" : "kg";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="20ft/40ft Container CBM Freight Load Estimator"
        description="Estimate how much of a 20ft or 40ft ocean container your cartons fill, by cubic feet (CBM shown too) and by weight, in pounds and inches or metric."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
        <div role="group" aria-label="Units" className="inline-flex rounded-lg border border-slate-300 overflow-hidden text-xs font-semibold">
          <button type="button" aria-pressed={us} onClick={() => switchUnits("us")} className={`px-3 py-1.5 ${us ? "bg-indigo-700 text-white" : "bg-white text-slate-700 hover:bg-slate-50"}`}>US (in, lb, cu ft)</button>
          <button type="button" aria-pressed={!us} onClick={() => switchUnits("metric")} className={`px-3 py-1.5 border-l border-slate-300 ${!us ? "bg-indigo-700 text-white" : "bg-white text-slate-700 hover:bg-slate-50"}`}>Metric (cm, kg, CBM)</button>
        </div>

        <div>
          <label htmlFor="shipping-container-load-calculator-field-1" className="block text-xs font-semibold text-slate-700 mb-1">Shipping Container Size</label>
          <select id="shipping-container-load-calculator-field-1"
            value={containerType}
            onChange={(e) => setContainerType(e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 focus:outline-indigo-500 font-medium"
          >
            <option value="20gp">{optionLabel("20gp")}</option>
            <option value="40gp">{optionLabel("40gp")}</option>
            <option value="40hc">{optionLabel("40hc")}</option>
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <InputField
            label={`Length (${lenUnit})`}
            value={cartonLength}
            onValueChange={(val) => setCartonLength(Math.max(0.1, Number(val) || 0))}
            type="number"
            min={0.1}
            suffix={lenUnit}
          />
          <InputField
            label={`Width (${lenUnit})`}
            value={cartonWidth}
            onValueChange={(val) => setCartonWidth(Math.max(0.1, Number(val) || 0))}
            type="number"
            min={0.1}
            suffix={lenUnit}
          />
          <InputField
            label={`Height (${lenUnit})`}
            value={cartonHeight}
            onValueChange={(val) => setCartonHeight(Math.max(0.1, Number(val) || 0))}
            type="number"
            min={0.1}
            suffix={lenUnit}
          />
          <InputField
            label={`Gross Weight (${wtUnit})`}
            value={cartonWeight}
            onValueChange={(val) => setCartonWeight(Math.max(0.1, Number(val) || 0))}
            type="number"
            min={0.1}
            suffix={wtUnit}
          />
        </div>

        <InputField
          label="Total Cargo Cartons to Ship"
          value={totalCartons}
          onValueChange={(val) => setTotalCartons(Math.max(1, Number(val) || 0))}
          type="number"
          min={1}
        />

        <div className="mt-4 flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ResultCard
          title={us ? "Total Cargo Volume" : "Total Cargo CBM"}
          value={us ? `${num(ft3(totalVolumeCbm), 1)} cu ft` : `${totalVolumeCbm.toFixed(2)} m³`}
          subtitle={us ? `${num(ft3(cartonCbm), 3)} cu ft per carton (${totalVolumeCbm.toFixed(2)} CBM total)` : `${cartonCbm.toFixed(3)} m³ per carton`}
          variant="indigo"
        />
        <ResultCard
          title="Volume Utilization"
          value={`${volumeUtilization.toFixed(1)}%`}
          subtitle={us ? `Capacity: ${num(ft3(selectedSpec.maxCbm))} cu ft (${selectedSpec.maxCbm} CBM)` : `Capacity: ${selectedSpec.maxCbm} CBM`}
          variant="light"
        />
        <ResultCard
          title="Payload Utilization"
          value={`${weightUtilization.toFixed(1)}%`}
          subtitle={us ? `${num(lb(totalWeightKg))} / ${num(lb(selectedSpec.maxPayloadKg))} lb` : `${num(totalWeightKg)} / ${num(selectedSpec.maxPayloadKg)} kg`}
          variant="light"
        />
        <ResultCard
          title="Max Theoretical Fit"
          value={`${theoreticalMaxCartons.toLocaleString()} boxes`}
          subtitle={`Available space`}
          variant="light"
        />
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h3 className="font-semibold text-slate-800">Packing & Stacking Feasibility</h3>
        <p className="text-slate-600">
          Your shipment utilizes <strong className="text-slate-800">{volumeUtilization.toFixed(1)}%</strong> of available cubic space and <strong className="text-slate-800">{weightUtilization.toFixed(1)}%</strong> of weight capacity. Standard practical pallet packing typically reaches 80–85% space efficiency due to pallet overhang and headspace clearance.
        </p>
      </div>
    </div>
  );
};
