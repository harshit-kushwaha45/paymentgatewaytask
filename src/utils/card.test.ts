import { describe, expect, it } from 'vitest';
import { caretAfterFormat, detectCardType, formatCardNumber, passesLuhn, previewCardNumber } from './card';

describe('detectCardType', () => {
  it.each([
    ['4242', 'visa'],
    ['5555', 'mastercard'],
    ['2221 00', 'mastercard'],
    ['2720 99', 'mastercard'],
    ['34', 'amex'],
    ['37', 'amex'],
    ['6011', 'unknown'],
    ['', 'unknown'],
  ])('%s -> %s', (input, expected) => {
    expect(detectCardType(input)).toBe(expected);
  });
});

describe('formatCardNumber', () => {
  it('groups visa and mastercard in fours', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
  });

  it('uses the 4-6-5 layout for amex', () => {
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
  });

  it('strips letters and caps the length for the card type', () => {
    expect(formatCardNumber('5555-5555-5555-4444-9999')).toBe('5555 5555 5555 4444');
  });
});

describe('passesLuhn', () => {
  it('accepts valid numbers and rejects a typo', () => {
    expect(passesLuhn('4242424242424242')).toBe(true);
    expect(passesLuhn('4242424242424241')).toBe(false);
  });
});

describe('previewCardNumber', () => {
  it('pads missing digits with dots', () => {
    expect(previewCardNumber('4242')).toBe('4242 •••• •••• ••••');
  });
});

describe('caretAfterFormat', () => {
  it('keeps the caret after the same digit when a space is inserted', () => {
    // typed the 5th digit at the end: "42424" -> "4242 4"
    expect(caretAfterFormat('42424', 5, '4242 4')).toBe(6);
  });

  it('keeps the caret in place when editing in the middle', () => {
    expect(caretAfterFormat('42142 4242', 3, '4214 2424 2')).toBe(3);
  });
});