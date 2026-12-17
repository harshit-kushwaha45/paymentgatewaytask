import { describe, expect, it } from 'vitest';
import { sanitizeAmount } from './currency';
import { formatExpiry } from './expiry';

describe('formatExpiry', () => {
  it('adds the slash after the month', () => {
    expect(formatExpiry('0828')).toBe('08/28');
  });

  it('pads a single digit month above 1', () => {
    expect(formatExpiry('4')).toBe('04/');
  });

  it('lets backspace remove the slash', () => {
    expect(formatExpiry('08', '08/')).toBe('0');
  });
});

describe('sanitizeAmount', () => {
  it('keeps at most two decimals and drops junk', () => {
    expect(sanitizeAmount('1,250.999')).toBe('1250.99');
    expect(sanitizeAmount('abc12')).toBe('12');
    expect(sanitizeAmount('.5')).toBe('0.5');
    expect(sanitizeAmount('007')).toBe('7');
  });
});