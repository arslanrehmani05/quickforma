/**
 * Unbiased Fisher-Yates shuffle that returns a new array.
 *
 * Do not use `array.sort(() => Math.random() - 0.5)` to shuffle: the comparator is inconsistent, so the result is
 * not uniform. With 4 options, the item that starts first ends up in the last slot only about 19% of the time
 * instead of 25%, which makes answer positions predictable in the games.
 */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
