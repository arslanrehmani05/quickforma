/**
 * Whole-word (or whole-phrase) matching for keyword lists. A match must not be glued to other letters or digits, so
 * "free" matches "Free shipping" and "free!" but not "freelance" or "carefree", and "fast" does not match "breakfast".
 * Terms with symbols such as "100%" or "$$$" are matched literally, with the same boundary rule at their letter or digit ends.
 */
export function containsTerm(text: string, term: string): boolean {
  const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const before = /^[\p{L}\p{N}]/u.test(term) ? '(?<![\\p{L}\\p{N}])' : '';
  const after = /[\p{L}\p{N}]$/u.test(term) ? '(?![\\p{L}\\p{N}])' : '';
  return new RegExp(before + escaped + after, 'u').test(text.toLowerCase());
}
