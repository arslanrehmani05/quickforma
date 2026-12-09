/**
 * Calendar date math on whole days (UTC, so daylight-saving changes never shift a count).
 * US federal holidays follow 5 U.S.C. 6103 with the standard observed-day rule (Saturday holidays observed Friday,
 * Sunday holidays observed Monday). Juneteenth is included from 2021, the year it became a federal holiday.
 */
const DAY = 86400000;
export const toDay = (iso: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 ? Math.round(t / DAY) : null; // rejects e.g. 2026-02-30
};
export const fromDay = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
export const weekday = (n: number) => new Date(n * DAY).getUTCDay(); // 0 Sunday … 6 Saturday
export const formatDay = (n: number) => new Date(n * DAY).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Add calendar months, clamping to the last day of a shorter month (Jan 31 + 1 month = Feb 28 or 29). */
export function addMonths(day: number, months: number): number {
  const D = new Date(day * DAY);
  const y = D.getUTCFullYear(), m = D.getUTCMonth() + months, dd = D.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Math.round(Date.UTC(y, m, Math.min(dd, last)) / DAY);
}

/** Calendar difference in whole years, months and days from a to b (a <= b): the most whole months that fit, then the days left. */
export function ymd(a: number, b: number) {
  const A = new Date(a * DAY), B = new Date(b * DAY);
  let months = (B.getUTCFullYear() - A.getUTCFullYear()) * 12 + (B.getUTCMonth() - A.getUTCMonth());
  while (months > 0 && addMonths(a, months) > b) months--;
  const days = b - addMonths(a, months);
  return { years: Math.floor(months / 12), months: months % 12, days };
}

const nthWeekday = (year: number, month: number, dow: number, n: number) => {
  const first = Math.round(Date.UTC(year, month, 1) / DAY);
  return first + ((dow - weekday(first) + 7) % 7) + (n - 1) * 7;
};
const lastWeekday = (year: number, month: number, dow: number) => {
  const last = Math.round(Date.UTC(year, month + 1, 0) / DAY);
  return last - ((weekday(last) - dow + 7) % 7);
};
const observed = (n: number) => (weekday(n) === 6 ? n - 1 : weekday(n) === 0 ? n + 1 : n);
const fixed = (y: number, m: number, d: number) => observed(Math.round(Date.UTC(y, m, d) / DAY));

export function federalHolidays(year: number): { day: number; name: string }[] {
  const h = [
    { day: fixed(year, 0, 1), name: "New Year's Day" },
    { day: nthWeekday(year, 0, 1, 3), name: 'Martin Luther King Jr. Day' },
    { day: nthWeekday(year, 1, 1, 3), name: "Washington's Birthday" },
    { day: lastWeekday(year, 4, 1), name: 'Memorial Day' },
    ...(year >= 2021 ? [{ day: fixed(year, 5, 19), name: 'Juneteenth' }] : []),
    { day: fixed(year, 6, 4), name: 'Independence Day' },
    { day: nthWeekday(year, 8, 1, 1), name: 'Labor Day' },
    { day: nthWeekday(year, 9, 1, 2), name: 'Columbus Day' },
    { day: fixed(year, 10, 11), name: 'Veterans Day' },
    { day: nthWeekday(year, 10, 4, 4), name: 'Thanksgiving Day' },
    { day: fixed(year, 11, 25), name: 'Christmas Day' },
  ];
  return h;
}
function holidaySet(fromDay: number, toDayN: number) {
  const s = new Set<number>();
  const y0 = new Date(fromDay * DAY).getUTCFullYear() - 1, y1 = new Date(toDayN * DAY).getUTCFullYear() + 1;
  for (let y = y0; y <= y1; y++) for (const h of federalHolidays(y)) s.add(h.day);
  return s;
}

/** Business days (Mon-Fri) from a to b. Counts the days after `a` up to and including `b`; with includeStart, `a` counts too. */
export function businessDays(a: number, b: number, opts: { includeStart?: boolean; skipHolidays?: boolean } = {}) {
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  const hol = opts.skipHolidays ? holidaySet(lo, hi) : null;
  let count = 0, holidays = 0;
  for (let n = opts.includeStart ? lo : lo + 1; n <= hi; n++) {
    const w = weekday(n);
    if (w === 0 || w === 6) continue;
    if (hol && hol.has(n)) { holidays++; continue; }
    count++;
  }
  return { count, holidaysSkipped: holidays };
}

/** Add (or subtract, when negative) calendar or business days. */
export function addDays(start: number, amount: number, business = false, skipHolidays = false): number {
  if (!business) return start + Math.trunc(amount);
  const step = amount < 0 ? -1 : 1;
  let left = Math.abs(Math.trunc(amount)), n = start;
  const hol = skipHolidays ? holidaySet(start - 4000, start + 4000) : null;
  while (left > 0) {
    n += step;
    const w = weekday(n);
    if (w === 0 || w === 6 || (hol && hol.has(n))) continue;
    left--;
  }
  return n;
}
