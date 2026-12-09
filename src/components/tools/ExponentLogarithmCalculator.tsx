import React, { useState, useMemo } from 'react';
import { Sparkles, Calculator } from 'lucide-react';
import { fmtReal, powerReal } from '../../utils/calculators/bigMath';

const parse = (s: string) => (s.trim() === '' || s.trim() === '-' ? NaN : Number(s));

export const ExponentLogarithmCalculator: React.FC = () => {
  const [xText, setXText] = useState('100');
  const [bText, setBText] = useState('10');
  const x = parse(xText);
  const b = parse(bText);

  const r = useMemo(() => {
    const ok = Number.isFinite(x);
    const logOk = ok && x > 0;
    const baseOk = Number.isFinite(b) && b > 0 && b !== 1;
    const log10 = logOk ? fmtReal(Math.log10(x)) : ok ? 'Undefined for x ≤ 0' : '—';
    const ln = logOk ? fmtReal(Math.log(x)) : ok ? 'Undefined for x ≤ 0' : '—';
    const logB = !ok ? '—' : !logOk ? 'Undefined for x ≤ 0' : !baseOk ? 'Base must be above 0 and not 1' : fmtReal(Math.log(x) / Math.log(b));
    const pw = ok && Number.isFinite(b) ? powerReal(b, x) : null;
    const power = !pw ? '—' : pw.ok ? pw.text : pw.reason;
    const ex = ok ? powerReal(Math.E, x) : null;
    const exp = !ex ? '—' : ex.ok ? ex.text : ex.reason;
    return { log10, ln, logB, power, exp };
  }, [x, b]);

  const field = 'w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:ring-2 focus:ring-indigo-600';
  const cards: [string, string, string][] = [
    ['log₁₀(x)', r.log10, 'text-white'],
    ['ln(x)', r.ln, 'text-indigo-300'],
    [`log base ${Number.isFinite(b) ? b : 'b'} of x`, r.logB, 'text-emerald-400'],
    [`${Number.isFinite(b) ? b : 'b'}^${Number.isFinite(x) ? x : 'x'}`, r.power, 'text-amber-300'],
    [`e^${Number.isFinite(x) ? x : 'x'}`, r.exp, 'text-sky-300'],
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Exponent & Logarithm Calculator</h2>
            <p className="text-xs text-slate-500">Common log, natural log, log in any base, bˣ and eˣ, with scientific notation for very large or small results.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="exponent-logarithm-calculator-field-1" className="block text-xs font-semibold text-slate-700 mb-1.5">Value x</label>
            <input id="exponent-logarithm-calculator-field-1" type="number" inputMode="decimal" value={xText} onChange={(e) => setXText(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor="exponent-logarithm-calculator-field-2" className="block text-xs font-semibold text-slate-700 mb-1.5">Base b</label>
            <input id="exponent-logarithm-calculator-field-2" type="number" inputMode="decimal" value={bText} onChange={(e) => setBText(e.target.value)} className={field} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {[['10', 'Base 10'], ['2', 'Base 2'], [String(Math.E), 'Base e']].map(([v, l]) => (
            <button key={l} type="button" onClick={() => setBText(v)} className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50">{l}</button>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3">
          <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-400" /> Results
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-center">
          {cards.map(([label, value, color]) => (
            <div key={label} className="bg-white/5 p-4 rounded-2xl border border-white/10 min-w-0">
              <div className="text-xs text-indigo-200 mb-1 break-all">{label}</div>
              <div className={`${value.length > 14 ? 'text-base' : 'text-2xl'} font-extrabold font-mono break-words ${color}`}>{value}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-indigo-200">Results are shown to 6 significant figures. Values of 10^15 or more, or below 10^-6, use scientific notation (× 10^n).</p>
      </div>
    </div>
  );
};
