import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { AmortizationRow } from '../../utils/calculators/loanMath';
import { yearlyTotals, paymentDate, scheduleCsv } from '../../utils/calculators/loanMath';
import { usd } from '../../utils/formatNumber';

interface Props {
  rows: AmortizationRow[];
  /** First payment month (0-11) and year, for dates in the monthly view. */
  startMonth: number;
  startYear: number;
  fileName?: string;
}

/** Amortization schedule with a yearly or monthly view and a CSV download (built in the browser, nothing uploaded). */
export const AmortizationTable: React.FC<Props> = ({ rows, startMonth, startYear, fileName = 'amortization-schedule.csv' }) => {
  const [view, setView] = useState<'yearly' | 'monthly'>('yearly');
  const years = useMemo(() => yearlyTotals(rows), [rows]);
  const hasExtra = rows.some((r) => r.extra > 0);

  const download = () => {
    const blob = new Blob([scheduleCsv(rows)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!rows.length) return null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900">Amortization schedule</h3>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Schedule view" className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-semibold">
            {(['yearly', 'monthly'] as const).map((v) => (
              <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v}
                className={`px-3 py-1.5 rounded-lg min-h-9 ${view === v ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                {v === 'yearly' ? 'By year' : 'By month'}
              </button>
            ))}
          </div>
          <button type="button" onClick={download} className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-9 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-indigo-400">
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>
      <div tabIndex={0} role="region" aria-label="Payment schedule (scrollable table)" className="max-h-96 overflow-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm tabular-nums">
          <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th scope="col" className="text-left font-semibold px-3 py-2">{view === 'yearly' ? 'Year' : 'Payment'}</th>
              <th scope="col" className="text-right font-semibold px-3 py-2">Interest</th>
              <th scope="col" className="text-right font-semibold px-3 py-2">Principal{hasExtra ? ' (incl. extra)' : ''}</th>
              <th scope="col" className="text-right font-semibold px-3 py-2">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {view === 'yearly'
              ? years.map((y) => (
                  <tr key={y.year}>
                    <td className="px-3 py-1.5 text-slate-700">{y.year}</td>
                    <td className="px-3 py-1.5 text-right">{usd(y.interest)}</td>
                    <td className="px-3 py-1.5 text-right">{usd(y.principal)}</td>
                    <td className="px-3 py-1.5 text-right font-semibold">{usd(y.balance)}</td>
                  </tr>
                ))
              : rows.map((r) => (
                  <tr key={r.month}>
                    <td className="px-3 py-1.5 text-slate-700 whitespace-nowrap">{r.month} <span className="text-xs text-slate-400">{paymentDate(r.month, startYear, startMonth)}</span></td>
                    <td className="px-3 py-1.5 text-right">{usd(r.interest)}</td>
                    <td className="px-3 py-1.5 text-right">{usd(r.principal + r.extra)}</td>
                    <td className="px-3 py-1.5 text-right font-semibold">{usd(r.balance)}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/** Horizontal stacked bar for a payment breakdown, with a legend. Pure SVG-free CSS, so it costs nothing to load. */
export const BreakdownBar: React.FC<{ parts: { label: string; value: number; color: string }[] }> = ({ parts }) => {
  const shown = parts.filter((p) => p.value > 0);
  const total = shown.reduce((s, p) => s + p.value, 0);
  if (!(total > 0)) return null;
  return (
    <div className="space-y-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        {shown.map((p) => <div key={p.label} style={{ width: `${(p.value / total) * 100}%`, backgroundColor: p.color }} />)}
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600">
        {shown.map((p) => (
          <li key={p.label} className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: p.color }} />
            <span>{p.label}</span>
            <span className="ml-auto font-semibold text-slate-800 tabular-nums">{usd(p.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
