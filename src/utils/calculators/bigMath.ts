/**
 * Exact integer combinatorics with BigInt, plus readable formatting for very large or very small numbers.
 */
export function factorialBig(n: number): bigint {
  let r = 1n;
  for (let i = 2n; i <= BigInt(n); i++) r *= i;
  return r;
}

/** nPr = n! / (n − r)!, exact. Returns 0n when r > n. */
export function permBig(n: number, r: number): bigint {
  if (r > n) return 0n;
  let p = 1n;
  for (let i = 0; i < r; i++) p *= BigInt(n - i);
  return p;
}

/** nCr = n! / (r! (n − r)!), exact. Returns 0n when r > n. */
export function combBig(n: number, r: number): bigint {
  if (r > n) return 0n;
  const k = Math.min(r, n - r);
  let c = 1n;
  for (let i = 1; i <= k; i++) c = (c * BigInt(n - k + i)) / BigInt(i);
  return c;
}

/** Formats a BigInt with thousands separators, or in scientific notation (with the digit count) when it is very long. */
export function fmtBig(v: bigint, maxDigits = 21): { text: string; digits: number; sci: string | null } {
  const s = v.toString();
  const digits = s.replace('-', '').length;
  const grouped = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (digits <= maxDigits) return { text: grouped, digits, sci: null };
  const m = `${s[0]}.${s.slice(1, 5)}`;
  const sci = `${m} × 10^${digits - 1}`;
  return { text: sci, digits, sci };
}

/** Formats any real number readably: plain with separators in a normal range, scientific notation outside it. */
export function fmtReal(x: number, sig = 6): string {
  if (!Number.isFinite(x)) return 'Too large to show';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) {
    const [m, e] = x.toExponential(sig - 1).split('e');
    return `${String(Number(m))} × 10^${Number(e)}`;
  }
  const v = Number(x.toPrecision(Math.max(sig, Math.ceil(Math.log10(a)) + 1)));
  return (Object.is(v, -0) ? 0 : v).toLocaleString('en-US', { maximumFractionDigits: 10 });
}

/**
 * b^x for real b and x, including results beyond the double range, which are returned as mantissa × 10^exponent.
 * A negative base with a non-integer exponent has no real value.
 */
export function powerReal(b: number, x: number): { ok: true; text: string; value: number } | { ok: false; reason: string } {
  if (b === 0) {
    if (x > 0) return { ok: true, text: '0', value: 0 };
    if (x === 0) return { ok: true, text: '1', value: 1 };
    return { ok: false, reason: 'Undefined (0 to a negative power)' };
  }
  if (b < 0 && !Number.isInteger(x)) return { ok: false, reason: 'Not a real number (negative base, fractional exponent)' };
  const v = Math.pow(b, x);
  if (Number.isFinite(v) && (v === 0 ? false : Math.abs(v) >= 1e-300)) return { ok: true, text: fmtReal(v), value: v };
  // Out of range: work in log10.
  const sign = b < 0 && Math.abs(x) % 2 === 1 ? '-' : '';
  const l = x * Math.log10(Math.abs(b));
  const e = Math.floor(l);
  const m = Math.pow(10, l - e);
  return { ok: true, text: `${sign}${Number(m.toPrecision(6))} × 10^${e}`, value: v };
}
