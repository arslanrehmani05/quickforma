/**
 * Display formatting for amounts shown on screen: en-US digit grouping with a fixed number of decimals (4199.17 -> "4,199.17").
 * Use it for text a visitor reads. Do NOT use it for exported or copied data (CSV, JSON, code): grouping commas would corrupt those.
 * Non-finite input keeps the plain toFixed output ("NaN", "Infinity") so existing empty/error states look exactly as before.
 */
export function fmt(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return value.toFixed(decimals);
  return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
