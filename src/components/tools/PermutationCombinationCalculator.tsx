import React, { useState, useMemo } from 'react';
import { Sparkles, Calculator } from 'lucide-react';
import { permBig, combBig, factorialBig, fmtBig } from '../../utils/calculators/bigMath';

const MAX_N = 1000;

export const PermutationCombinationCalculator: React.FC = () => {
  const [nText, setNText] = useState('8');
  const [rText, setRText] = useState('3');
  const n = Number(nText);
  const r = Number(rText);

  const res = useMemo(() => {
    if (nText.trim() === '' || rText.trim() === '') return { error: 'Enter n and r.' };
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) return { error: 'n and r must be whole numbers of 0 or more.' };
    if (n > MAX_N) return { error: `n can be at most ${MAX_N.toLocaleString('en-US')}.` };
    if (r > MAX_N) return { error: `r can be at most ${MAX_N.toLocaleString('en-US')}.` };
    return {
      error: null,
      nPr: fmtBig(permBig(n, r)),
      nCr: fmtBig(combBig(n, r)),
      nFact: fmtBig(factorialBig(n)),
      permRep: fmtBig(BigInt(n) ** BigInt(r)),
      combRep: n === 0 ? fmtBig(r === 0 ? 1n : 0n) : fmtBig(combBig(n + r - 1, r)),
      rFact: fmtBig(factorialBig(r)),
    };
  }, [n, r, nText, rText]);

  const field = 'w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-center outline-none focus:ring-2 focus:ring-indigo-600';
  const Card = ({ label, sub, v, color }: { label: string; sub: string; v: ReturnType<typeof fmtBig>; color: string }) => (
    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 min-w-0">
      <div className="text-xs text-indigo-200 mb-1">{label}</div>
      <div className={`${v.text.length > 16 ? 'text-lg' : 'text-3xl'} font-extrabold font-mono break-words ${color}`}>{v.text}</div>
      <div className="text-xs text-indigo-300 mt-1">{sub}{v.sci ? ` (${v.digits.toLocaleString('en-US')} digits)` : ''}</div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Permutation & Combination Calculator</h2>
            <p className="text-xs text-slate-500">nPr = n! ÷ (n − r)! when order matters; nCr = n! ÷ (r!(n − r)!) when it does not. Exact results, with or without repetition.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="permutation-combination-calculator-field-1" className="block text-xs font-semibold text-slate-700 mb-1.5">Total objects (n)</label>
            <input id="permutation-combination-calculator-field-1" type="number" min={0} max={MAX_N} step={1} value={nText} onChange={(e) => setNText(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor="permutation-combination-calculator-field-2" className="block text-xs font-semibold text-slate-700 mb-1.5">Number chosen (r)</label>
            <input id="permutation-combination-calculator-field-2" type="number" min={0} step={1} value={rText} onChange={(e) => setRText(e.target.value)} className={field} />
          </div>
        </div>
        {res.error && <p className="text-sm text-red-700" role="alert">{res.error}</p>}
        {!res.error && r > n && <p className="text-sm text-amber-700">r is larger than n, so there are no selections without repetition. With repetition allowed, the counts below still apply.</p>}
      </div>

      {!res.error && res.nPr && (
        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3">
            <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Results for n = {n}, r = {r}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <Card label="Permutations (nPr)" sub="Order matters, no repeats" v={res.nPr} color="text-white" />
            <Card label="Combinations (nCr)" sub="Order does not matter, no repeats" v={res.nCr} color="text-emerald-400" />
            <Card label={`Factorial (${n}!)`} sub={`Ways to arrange all ${n}`} v={res.nFact!} color="text-amber-300" />
            <Card label="Permutations with repetition (nʳ)" sub="Order matters, repeats allowed" v={res.permRep!} color="text-sky-300" />
            <Card label="Combinations with repetition" sub="(n + r − 1)Cr, repeats allowed" v={res.combRep!} color="text-pink-300" />
            <Card label={`r! (${r}!)`} sub="nPr = nCr × r!" v={res.rFact!} color="text-indigo-200" />
          </div>
        </div>
      )}
    </div>
  );
};
