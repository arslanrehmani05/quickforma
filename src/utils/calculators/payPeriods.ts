/**
 * Pay period conversion. Unadjusted figures assume pay for every working day of the year (hours/week × 52 weeks).
 * Adjusted figures spread the same yearly pay over the days actually worked, after unpaid holidays and vacation days.
 */
export type PayUnit = 'hour' | 'day' | 'week' | 'biweek' | 'semimonth' | 'month' | 'year';
export const PAY_UNITS: { unit: PayUnit; label: string }[] = [
  { unit: 'hour', label: 'Hourly' }, { unit: 'day', label: 'Daily' }, { unit: 'week', label: 'Weekly' }, { unit: 'biweek', label: 'Every two weeks' },
  { unit: 'semimonth', label: 'Twice a month' }, { unit: 'month', label: 'Monthly' }, { unit: 'year', label: 'Yearly' },
];

export interface PayInput { amount: number; unit: PayUnit; hoursPerWeek: number; daysPerWeek: number; unpaidDaysOff: number }

export function annualFrom({ amount, unit, hoursPerWeek, daysPerWeek }: PayInput): number {
  const hoursPerDay = daysPerWeek > 0 ? hoursPerWeek / daysPerWeek : 0;
  switch (unit) {
    case 'hour': return amount * hoursPerWeek * 52;
    case 'day': return amount * daysPerWeek * 52;
    case 'week': return amount * 52;
    case 'biweek': return amount * 26;
    case 'semimonth': return amount * 24;
    case 'month': return amount * 12;
    default: void hoursPerDay; return amount;
  }
}

export function convertPay(input: PayInput) {
  const annual = annualFrom(input);
  const workDays = Math.max(0, input.daysPerWeek * 52);
  const hoursPerDay = input.daysPerWeek > 0 ? input.hoursPerWeek / input.daysPerWeek : 0;
  const daysWorked = Math.max(0, workDays - Math.max(0, input.unpaidDaysOff));
  const per = (yearly: number, days: number) => {
    const hours = days * hoursPerDay;
    return {
      hour: hours > 0 ? yearly / hours : 0,
      day: days > 0 ? yearly / days : 0,
      week: yearly / 52,
      biweek: yearly / 26,
      semimonth: yearly / 24,
      month: yearly / 12,
      year: yearly,
    } as Record<PayUnit, number>;
  };
  // "Adjusted" keeps the same yearly pay but divides it over fewer days and hours, so the hourly and daily rates rise.
  // When the input is an hourly or daily rate, unpaid days off instead lower the yearly total.
  const hourlyOrDaily = input.unit === 'hour' || input.unit === 'day';
  const adjustedAnnual = hourlyOrDaily
    ? (input.unit === 'hour' ? input.amount * daysWorked * hoursPerDay : input.amount * daysWorked)
    : annual;
  return {
    annual,
    workDays,
    daysWorked,
    hoursPerYear: workDays * hoursPerDay,
    unadjusted: per(annual, workDays),
    adjusted: hourlyOrDaily ? per(adjustedAnnual, daysWorked) : per(annual, daysWorked),
  };
}
