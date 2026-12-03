import { describe, it, expect } from 'vitest';
import { fmt, usd, cleanResultText } from '../../src/utils/formatNumber';

describe('display formatting', () => {
  it('fmt groups digits and shows an en dash for non-finite values', () => {
    expect(fmt(4199.17)).toBe('4,199.17');
    expect(fmt(NaN)).toBe('–');
    expect(fmt(Infinity)).toBe('–');
  });

  it('usd puts the minus sign before the dollar sign', () => {
    expect(usd(1234.5)).toBe('$1,234.50');
    expect(usd(-0.3)).toBe('-$0.30');
    expect(usd(-21600, 0)).toBe('-$21,600');
  });

  it('usd never shows -$0.00 and rounds like fmt', () => {
    expect(usd(-0.001)).toBe('$0.00');
    expect(usd(250 * 0.0349 + 0.49)).toBe('$' + fmt(250 * 0.0349 + 0.49));
    expect(usd(NaN)).toBe('–');
  });

  it('cleanResultText removes NaN and Infinity and fixes $-', () => {
    expect(cleanResultText('+NaN%')).toBe('–');
    expect(cleanResultText('$NaN')).toBe('–');
    expect(cleanResultText('Infinityx annual expenses')).toBe('–x annual expenses');
    expect(cleanResultText('$-1,200 saved')).toBe('-$1,200 saved');
    expect(cleanResultText('$1,200 (4.5%)')).toBe('$1,200 (4.5%)');
  });
});
