import React, { useState, useMemo } from 'react';
import { Sparkles, Calculator } from 'lucide-react';
import { ToolHeader } from '../ui/ToolHeader';
import { InputField } from '../ui/InputField';
import { ResultCard } from '../ui/ResultCard';

export const ExponentLogarithmCalculator: React.FC = () => {
  const [baseVal, setBaseVal] = useState<number>(10);
  const [inputX, setInputX] = useState<number>(100);

  const calculation = useMemo(() => {
    if (inputX <= 0) {
      return { log10: 'Undefined (x ≤ 0)', ln: 'Undefined (x ≤ 0)', logBase: 'Undefined', exponent: '0' };
    }
    const log10 = Math.log10(inputX);
    const ln = Math.log(inputX);
    const logBase = baseVal > 0 && baseVal !== 1 ? Math.log(inputX) / Math.log(baseVal) : NaN;
    const powerResult = Math.pow(baseVal, inputX);

    return {
      log10: Math.round(log10 * 10000) / 10000,
      ln: Math.round(ln * 10000) / 10000,
      logBase: !isNaN(logBase) ? Math.round(logBase * 10000) / 10000 : 'Undefined',
      powerResult: powerResult < 1e12 ? Math.round(powerResult * 10000) / 10000 : powerResult.toExponential(4),
    };
  }, [baseVal, inputX]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Exponent & Logarithm Calculator</h2>
            <p className="text-xs text-slate-500">
              Calculate base-10 log ($\log_{10}$), natural log ($\ln$), custom base log ($\log_b(x)$), and powers ($b^x$).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="exponent-logarithm-calculator-field-1" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Value $x$
            </label>
            <input id="exponent-logarithm-calculator-field-1"
              type="number"
              value={inputX}
              onChange={(e) => setInputX(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label htmlFor="exponent-logarithm-calculator-field-2" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Base $b$
            </label>
            <input id="exponent-logarithm-calculator-field-2"
              type="number"
              value={baseVal}
              onChange={(e) => setBaseVal(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3">
          <span className="text-xs font-semibold  text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-400" /> Logarithmic & Exponential Results
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="text-xs text-indigo-200 mb-1">$\log_{10}(x)$</div>
            <div className="text-2xl font-extrabold text-white font-mono">{calculation.log10}</div>
          </div>
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="text-xs text-indigo-200 mb-1">Natural Log $\ln(x)$</div>
            <div className="text-2xl font-extrabold text-indigo-300 font-mono">{calculation.ln}</div>
          </div>
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="text-xs text-indigo-200 mb-1">$\log_b(x)$</div>
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">{calculation.logBase}</div>
          </div>
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="text-xs text-indigo-200 mb-1">Exponent $b^x$</div>
            <div className="text-2xl font-extrabold text-amber-300 font-mono">{calculation.powerResult}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
