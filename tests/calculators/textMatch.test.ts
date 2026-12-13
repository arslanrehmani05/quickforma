import { describe, it, expect } from 'vitest';
import { containsTerm } from '../../src/utils/textMatch';

describe('whole-word keyword matching', () => {
  it('matches whole words, with punctuation and any case', () => {
    expect(containsTerm('Free shipping today', 'free')).toBe(true);
    expect(containsTerm('Get it FREE!', 'free')).toBe(true);
    expect(containsTerm('free, fast, easy', 'fast')).toBe(true);
    expect(containsTerm('Act now: last chance', 'act now')).toBe(true);
  });
  it('does not match inside longer words', () => {
    expect(containsTerm('Freelance tips', 'free')).toBe(false);
    expect(containsTerm('A carefree weekend', 'free')).toBe(false);
    expect(containsTerm('Easy breakfast ideas', 'fast')).toBe(false);
    expect(containsTerm('Open the window', 'win')).toBe(false);
    expect(containsTerm('Cashback offers', 'cash')).toBe(false);
  });
  it('matches symbols literally', () => {
    expect(containsTerm('Save 100% today', '100%')).toBe(true);
    expect(containsTerm('Earn $$$ fast', '$$$')).toBe(true);
    expect(containsTerm('1100% growth', '100%')).toBe(false);
  });
});
