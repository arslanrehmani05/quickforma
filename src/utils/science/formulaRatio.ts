/**
 * Turns mole ratios (relative to the smallest, so one of them is 1) into the smallest whole-number ratio.
 * It tries multipliers 1, 2, 3, ... and takes the first one for which every scaled ratio is within `tolerance` of a whole
 * number, so 1 : 1.5 : 1 becomes 2 : 3 : 2 and 2.68 : 5.35 : 1 becomes 8 : 16 : 3 (instead of rounding each one separately).
 * If no multiplier up to `maxMultiplier` fits, the ratios are rounded and `exact` is false.
 */
export function wholeNumberRatio(ratios: number[], maxMultiplier = 12, tolerance = 0.1): { values: number[]; multiplier: number; exact: boolean } {
  for (let k = 1; k <= maxMultiplier; k++) {
    if (ratios.every((r) => Math.abs(r * k - Math.round(r * k)) <= tolerance)) {
      return { values: ratios.map((r) => Math.round(r * k)), multiplier: k, exact: true };
    }
  }
  return { values: ratios.map((r) => Math.round(r)), multiplier: 1, exact: false };
}
