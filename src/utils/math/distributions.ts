/**
 * Probability distributions for the statistics tools: normal, Student's t, chi-square and F.
 * Built on the regularized incomplete gamma and beta functions (series and continued fractions, as in
 * Numerical Recipes), accurate to about 1e-12, so p-values and critical values match statistical tables.
 */

const EPS = 1e-15;
const FPMIN = 1e-300;

/** Natural log of the gamma function (Lanczos approximation, g = 7, n = 9). */
export function lnGamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lnGamma(1 - x);
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  x -= 1;
  let a = c[0];
  const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Regularized lower incomplete gamma P(a, x). */
export function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  if (x < a + 1) {
    let ap = a, sum = 1 / a, del = sum;
    for (let n = 0; n < 1000; n++) {
      ap += 1; del *= x / ap; sum += del;
      if (Math.abs(del) < Math.abs(sum) * EPS) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - lnGamma(a));
  }
  return 1 - gammaQcf(a, x);
}

function gammaQcf(a: number, x: number): number {
  let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c; h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h;
}

/** Regularized upper incomplete gamma Q(a, x) = 1 − P(a, x). */
export function gammaQ(a: number, x: number): number {
  if (x <= 0) return 1;
  return x < a + 1 ? 1 - gammaP(a, x) : gammaQcf(a, x);
}

function betaCf(a: number, b: number, x: number): number {
  const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 1000; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c; h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

/** Regularized incomplete beta I_x(a, b). */
export function betaI(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * betaCf(a, b, x)) / a : 1 - (bt * betaCf(b, a, 1 - x)) / b;
}

/** Standard normal cumulative distribution Φ(z). */
export function normalCdf(z: number): number {
  const p = 0.5 * gammaQ(0.5, (z * z) / 2); // = P(Z > |z|)
  return z >= 0 ? 1 - p : p;
}

/** Two-tailed p-value for a z statistic. */
export function normalTwoTailedP(z: number): number {
  return gammaQ(0.5, (z * z) / 2);
}

/** Student's t cumulative distribution. */
export function tCdf(t: number, df: number): number {
  const x = df / (df + t * t);
  const tail = 0.5 * betaI(x, df / 2, 0.5); // P(T > |t|)
  return t >= 0 ? 1 - tail : tail;
}

/** Two-tailed p-value for a t statistic with df degrees of freedom. */
export function tTwoTailedP(t: number, df: number): number {
  return betaI(df / (df + t * t), df / 2, 0.5);
}

/** Chi-square upper-tail p-value P(X ≥ x). */
export function chiSquareP(x: number, df: number): number {
  return gammaQ(df / 2, x / 2);
}

/** F-distribution upper-tail p-value P(F ≥ f) for d1 and d2 degrees of freedom. */
export function fP(f: number, d1: number, d2: number): number {
  if (f <= 0) return 1;
  return betaI(d2 / (d2 + d1 * f), d2 / 2, d1 / 2);
}

function bisect(fn: (x: number) => number, target: number, lo: number, hi: number): number {
  // fn is decreasing (an upper-tail probability); find x with fn(x) = target
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (fn(mid) > target) lo = mid; else hi = mid;
    if (hi - lo < 1e-13 * Math.max(1, hi)) break;
  }
  return (lo + hi) / 2;
}

/** Two-tailed critical value of t: the t with P(|T| > t) = alpha. */
export function tCritical(alpha: number, df: number): number {
  return bisect((t) => tTwoTailedP(t, df), alpha, 0, 1e4);
}

/** Two-tailed critical value of z: the z with P(|Z| > z) = alpha. */
export function zCritical(alpha: number): number {
  return bisect((z) => normalTwoTailedP(z), alpha, 0, 40);
}

/** Upper-tail critical value of chi-square: the x with P(X ≥ x) = alpha. */
export function chiSquareCritical(alpha: number, df: number): number {
  return bisect((x) => chiSquareP(x, df), alpha, 0, Math.max(100, df * 20));
}

/** Upper-tail critical value of F: the f with P(F ≥ f) = alpha. */
export function fCritical(alpha: number, d1: number, d2: number): number {
  return bisect((f) => fP(f, d1, d2), alpha, 0, 1e6);
}

/** Formats a p-value for display: four decimals, or "< 0.0001" for very small values. */
export function formatP(p: number): string {
  if (!Number.isFinite(p)) return '–';
  if (p < 0.0001) return '< 0.0001';
  return p.toFixed(4);
}

/** Inverse of the standard normal CDF: the z with Φ(z) = p, for 0 < p < 1. */
export function normalQuantile(p: number): number {
  if (!(p > 0 && p < 1)) return p <= 0 ? -Infinity : Infinity;
  let lo = -40, hi = 40;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (normalCdf(mid) < p) lo = mid; else hi = mid;
    if (hi - lo < 1e-13) break;
  }
  return (lo + hi) / 2;
}

/**
 * Process sigma level for a defect rate in defects per million opportunities, using the conventional 1.5-sigma shift:
 * sigma = Φ⁻¹(1 − DPMO / 1,000,000) + 1.5. (3.4 DPMO is 6.0 sigma; 66,807 DPMO is 3.0 sigma.)
 */
export function sigmaLevelFromDpmo(dpmo: number): number {
  if (!(dpmo > 0)) return Infinity;
  if (dpmo >= 1e6) return -Infinity;
  return normalQuantile(1 - dpmo / 1e6) + 1.5;
}

/** Poisson probability mass P(X = k), computed in log space so large k and λ do not overflow. */
export function poissonPmf(k: number, lambda: number): number {
  if (lambda <= 0) return k === 0 ? 1 : 0;
  return Math.exp(-lambda + k * Math.log(lambda) - lnGamma(k + 1));
}

/** Poisson cumulative P(X ≤ k) = Q(k + 1, λ), the regularized upper incomplete gamma function. */
export function poissonCdf(k: number, lambda: number): number {
  if (k < 0) return 0;
  if (lambda <= 0) return 1;
  return gammaQ(k + 1, lambda);
}

/** Binomial probability mass P(X = k) for n trials, computed in log space (any n). */
export function binomialPmf(n: number, k: number, p: number): number {
  if (k < 0 || k > n) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

/** Binomial cumulative P(X ≤ k) = I_{1−p}(n − k, k + 1). */
export function binomialCdf(n: number, k: number, p: number): number {
  if (k < 0) return 0;
  if (k >= n) return 1;
  if (p <= 0) return 1;
  if (p >= 1) return 0;
  return betaI(1 - p, n - k, k + 1);
}
