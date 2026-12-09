import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { ResetButton } from '../common/ResetButton';
import { toDay, fromDay, ymd, businessDays, addDays, formatDay } from '../../utils/calculators/dateMath';

/**
 * Date calculator: days between two dates (calendar years/months/days, weeks, business days with optional US federal holidays)
 * and adding or subtracting calendar or business days. Math: utils/calculators/dateMath.ts.
 */
const inputCls = 'w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-indigo-600';
const plural = (n: number, w: string) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;

export const DateDifferenceCalculator: React.FC = () => {
  const [mode, setMode] = useState<'between' | 'add'>('between');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [includeEnd, setIncludeEnd] = useState(false);
  const [skipHolidays, setSkipHolidays] = useState(false);
  const [amount, setAmount] = useState(30);
  const [unit, setUnit] = useState<'days' | 'business' | 'weeks' | 'months' | 'years'>('days');
  const [direction, setDirection] = useState<1 | -1>(1);
  // Start from today in the visitor's own time zone (set after load so the server render matches).
  useEffect(() => {
    const now = new Date();
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const end = new Date(now.getFullYear(), 11, 31);
    setStartDate(iso(now)); setEndDate(iso(end));
  }, []);

  const a = toDay(startDate), b = toDay(endDate);
  const valid = a !== null && b !== null;
  let between = null as null | { total: number; y: ReturnType<typeof ymd>; biz: ReturnType<typeof businessDays>; reversed: boolean };
  if (mode === 'between' && valid) {
    const lo = Math.min(a!, b!), hi = Math.max(a!, b!);
    between = { total: hi - lo + (includeEnd ? 1 : 0), y: ymd(lo, hi + (includeEnd ? 1 : 0)), biz: businessDays(lo, hi, { includeStart: includeEnd, skipHolidays }), reversed: a! > b! };
  }
  let added: number | null = null;
  if (mode === 'add' && a !== null) {
    const n = Math.round(amount) * direction;
    if (unit === 'days') added = addDays(a, n);
    else if (unit === 'business') added = addDays(a, n, true, skipHolidays);
    else if (unit === 'weeks') added = addDays(a, n * 7);
    else {
      const D = new Date(a * 86400000);
      const months = unit === 'months' ? n : n * 12;
      const y = D.getUTCFullYear(), m = D.getUTCMonth() + months, dd = D.getUTCDate();
      const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      added = Math.round(Date.UTC(y, m, Math.min(dd, last)) / 86400000);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="p-5 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600"><Calendar className="w-6 h-6" /></div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Date Calculator</h2>
              <p className="text-slate-600 text-sm">Days between two dates, business days, or a date plus or minus days, weeks, months or years.</p>
            </div>
          </div>
          <ResetButton onReset={() => { setMode('between'); setIncludeEnd(false); setSkipHolidays(false); setAmount(30); setUnit('days'); setDirection(1); }} />
        </div>

        <div role="group" aria-label="Calculate" className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-semibold">
          <button type="button" aria-pressed={mode === 'between'} onClick={() => setMode('between')} className={`px-4 py-2 rounded-lg min-h-10 ${mode === 'between' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'}`}>Days between dates</button>
          <button type="button" aria-pressed={mode === 'add'} onClick={() => setMode('add')} className={`px-4 py-2 rounded-lg min-h-10 ${mode === 'add' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'}`}>Add or subtract</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="date-start" className="block text-slate-700 text-xs font-semibold mb-1.5">{mode === 'between' ? 'Start date' : 'Start from'}</label>
            <input id="date-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} />
          </div>
          {mode === 'between' ? (
            <div>
              <label htmlFor="date-end" className="block text-slate-700 text-xs font-semibold mb-1.5">End date</label>
              <input id="date-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputCls} />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="date-dir" className="block text-slate-700 text-xs font-semibold mb-1.5">Add or subtract</label>
                <select id="date-dir" value={direction} onChange={(e) => setDirection(Number(e.target.value) as 1 | -1)} className={inputCls}>
                  <option value={1}>Add</option><option value={-1}>Subtract</option>
                </select>
              </div>
              <div>
                <label htmlFor="date-amount" className="block text-slate-700 text-xs font-semibold mb-1.5">Amount</label>
                <input id="date-amount" type="number" min={0} max={100000} value={amount} onChange={(e) => setAmount(Math.min(100000, Math.max(0, Number(e.target.value) || 0)))} className={inputCls} />
              </div>
              <div>
                <label htmlFor="date-unit" className="block text-slate-700 text-xs font-semibold mb-1.5">Unit</label>
                <select id="date-unit" value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)} className={inputCls}>
                  <option value="days">Days</option><option value="business">Business days</option><option value="weeks">Weeks</option><option value="months">Months</option><option value="years">Years</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
          {mode === 'between' && (
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={includeEnd} onChange={(e) => setIncludeEnd(e.target.checked)} className="rounded text-indigo-600" /> Include the end date (count both days)</label>
          )}
          {(mode === 'between' || unit === 'business') && (
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={skipHolidays} onChange={(e) => setSkipHolidays(e.target.checked)} className="rounded text-indigo-600" /> Skip US federal holidays in business days</label>
          )}
        </div>

        {mode === 'between' && (!valid ? (
          <p className="text-sm text-rose-600">Enter two valid dates.</p>
        ) : between && (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-indigo-600 text-white space-y-1">
              <span className="text-xs font-bold text-indigo-200">{between.reversed ? 'The end date is before the start date. Difference' : 'Difference'}</span>
              <div className="text-4xl font-extrabold">{plural(between.total, 'day')}</div>
              {(between.y.years > 0 || between.y.months > 0) && (
                <p className="text-sm text-indigo-100">{[between.y.years && plural(between.y.years, 'year'), between.y.months && plural(between.y.months, 'month'), between.y.days && plural(between.y.days, 'day')].filter(Boolean).join(', ')}</p>
              )}
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Weeks</dt><dd className="font-bold text-slate-900">{plural(Math.floor(between.total / 7), 'week')}{between.total % 7 ? `, ${plural(between.total % 7, 'day')}` : ''}</dd></div>
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Business days</dt><dd className="font-bold text-slate-900">{between.biz.count.toLocaleString()}</dd></div>
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Weekend days</dt><dd className="font-bold text-slate-900">{(between.total - between.biz.count - between.biz.holidaysSkipped).toLocaleString()}</dd></div>
              <div className="p-3 rounded-xl border border-slate-200"><dt className="text-xs text-slate-500">Hours</dt><dd className="font-bold text-slate-900">{(between.total * 24).toLocaleString()}</dd></div>
            </dl>
            {skipHolidays && <p className="text-xs text-slate-500">{plural(between.biz.holidaysSkipped, 'federal holiday')} on weekdays left out of the business-day count.</p>}
          </div>
        ))}

        {mode === 'add' && (a === null ? (
          <p className="text-sm text-rose-600">Enter a valid start date.</p>
        ) : added !== null && (
          <div className="p-6 rounded-2xl bg-indigo-600 text-white space-y-1">
            <span className="text-xs font-bold text-indigo-200">{amount.toLocaleString()} {unit === 'business' ? 'business days' : unit} {direction === 1 ? 'after' : 'before'} {formatDay(a)}</span>
            <div className="text-3xl sm:text-4xl font-extrabold">{formatDay(added)}</div>
            <p className="text-sm text-indigo-100">{fromDay(added)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
