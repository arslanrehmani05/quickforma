/**
 * Net present value and internal rate of return for a series of cash flows, where flows[0] happens now (period 0).
 * The IRR is the rate where NPV = 0. It only exists when there is at least one outflow and one inflow, and it can be
 * non-unique when the sign of the flows changes more than once, so the result says which case applies.
 */
export function npv(rate: number, flows: number[]): number {
  return flows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + rate, t), 0);
}

export type IrrResult =
  | { status: 'ok'; rate: number }
  | { status: 'multiple'; rate: number } // a root was found, but the flows change sign more than once so others may exist
  | { status: 'none'; reason: 'no-sign-change' | 'no-root' };

export function irr(flows: number[]): IrrResult {
  const hasNeg = flows.some((c) => c < 0), hasPos = flows.some((c) => c > 0);
  if (!hasNeg || !hasPos) return { status: 'none', reason: 'no-sign-change' };
  let changes = 0;
  const signs = flows.filter((c) => c !== 0).map((c) => Math.sign(c));
  for (let i = 1; i < signs.length; i++) if (signs[i] !== signs[i - 1]) changes++;

  // Scan for the first sign change of NPV, from −99% upward on a growing grid, then bisect.
  const grid: number[] = [];
  for (let r = -0.99; r < 1; r += 0.01) grid.push(Number(r.toFixed(2)));
  for (let r = 1; r <= 1e4; r *= 1.05) grid.push(r);
  let prevR = grid[0], prevV = npv(prevR, flows);
  for (let i = 1; i < grid.length; i++) {
    const r = grid[i], v = npv(r, flows);
    if (prevV === 0) return { status: changes > 1 ? 'multiple' : 'ok', rate: prevR };
    if (Number.isFinite(prevV) && Number.isFinite(v) && Math.sign(v) !== Math.sign(prevV)) {
      let lo = prevR, hi = r, vlo = prevV;
      for (let k = 0; k < 200; k++) {
        const mid = (lo + hi) / 2, vm = npv(mid, flows);
        if (Math.sign(vm) === Math.sign(vlo)) { lo = mid; vlo = vm; } else hi = mid;
        if (hi - lo < 1e-13) break;
      }
      return { status: changes > 1 ? 'multiple' : 'ok', rate: (lo + hi) / 2 };
    }
    prevR = r; prevV = v;
  }
  return { status: 'none', reason: 'no-root' };
}
