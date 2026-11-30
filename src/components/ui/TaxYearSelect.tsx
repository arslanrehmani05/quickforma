import React, { useId } from 'react';
import { Calendar } from 'lucide-react';
import { SELECTABLE_TAX_YEARS } from '../../utils/calculators/payrollTax';

interface TaxYearSelectProps<Y extends number> { value: Y; onChange: (year: Y) => void; years?: readonly Y[]; className?: string }

/** Tax-year chooser shared by the tools that depend on yearly IRS/SSA figures. Each tool decides its default (its CURRENT_* constant) so the server-rendered page and the first client render agree. */
export function TaxYearSelect<Y extends number = number>({ value, onChange, years, className = '' }: TaxYearSelectProps<Y>) {
  const id = useId();
  const list = (years ?? (SELECTABLE_TAX_YEARS as readonly number[])) as readonly number[];
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold self-start sm:self-center ${className}`}>
      <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
      <label htmlFor={id}>Tax year</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) as Y)}
        className="bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600"
      >
        {list.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}
