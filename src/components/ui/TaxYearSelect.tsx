import React, { useId } from 'react';
import { Calendar } from 'lucide-react';
import { SELECTABLE_TAX_YEARS, type TaxYear } from '../../utils/calculators/payrollTax';

interface TaxYearSelectProps { value: TaxYear; onChange: (year: TaxYear) => void; className?: string }

/** Tax-year chooser shared by the tools that use the payroll tax tables. The default is chosen by the tool (CURRENT_TAX_YEAR) so the server-rendered page and the first client render agree. */
export const TaxYearSelect: React.FC<TaxYearSelectProps> = ({ value, onChange, className = '' }) => {
  const id = useId();
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold self-start sm:self-center ${className}`}>
      <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
      <label htmlFor={id}>Tax year</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) as TaxYear)}
        className="bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600"
      >
        {SELECTABLE_TAX_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
};
