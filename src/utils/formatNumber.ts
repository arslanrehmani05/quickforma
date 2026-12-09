/**
 * Display formatting for amounts shown on screen: en-US digit grouping with a fixed number of decimals (4199.17 -> "4,199.17").
 * Use it for text a visitor reads. Do NOT use it for exported or copied data (CSV, JSON, code): grouping commas would corrupt those.
 * Non-finite input (NaN or Infinity, e.g. after a visitor clears a field that is a divisor) shows as an en dash, not "NaN".
 */
export function fmt(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '–';
  return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/**
 * Cleans a result string built from numbers before it is shown: "NaN" and "Infinity" (from dividing by a cleared field)
 * become an en dash, and "$-12" becomes "-$12".
 */
export function cleanResultText(text: string): string {
  return text
    .replace(/[+-]?\$?[+-]?(?:NaN|Infinity)%?/g, '\u2013')
    .replace(/\$-(?=\d)/g, '-$');
}

/**
 * A dollar amount for display: usd(-0.3) -> "-$0.30", usd(1234.5) -> "$1,234.50". Values that round to zero show "$0.00"
 * (never "-$0.00"), and non-finite input shows an en dash. Display only, like fmt.
 */
export function usd(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '–';
  const digits = fmt(Math.abs(value), decimals); // same rounding as fmt
  const isZero = digits === fmt(0, decimals);
  return (value < 0 && !isZero ? '-$' : '$') + digits;
}

/** A dollar amount with an explicit sign: "+$1,200.00", "-$1,200.00", and "$0.00" for zero. Display only. */
export function usdSigned(value: number, decimals = 2): string {
  const s = usd(value, decimals);
  return value > 0 && s !== usd(0, decimals) ? '+' + s : s;
}
