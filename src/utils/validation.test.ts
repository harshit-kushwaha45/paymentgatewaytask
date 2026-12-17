import { describe, expect, it } from 'vitest';
import {
  validateAmount,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateForm,
  validateHolderName,
} from './validation';

const now = new Date(2026, 11, 17);

describe('validateCardNumber', () => {
  it('passes a valid visa', () => {
    expect(validateCardNumber('4242 4242 4242 4242')).toBeUndefined();
  });

  it('flags unsupported networks', () => {
    expect(validateCardNumber('6011 1111 1111 1117')).toMatch(/Visa, Mastercard and American Express/);
  });

  it('flags incomplete and mistyped numbers', () => {
    expect(validateCardNumber('4242 4242')).toBe('Card number is incomplete');
    expect(validateCardNumber('4242 4242 4242 4241')).toMatch(/not valid/);
  });
});

describe('validateExpiry', () => {
  it('accepts the current month', () => {
    expect(validateExpiry('12/26', now)).toBeUndefined();
  });

  it('rejects past dates and bad months', () => {
    expect(validateExpiry('11/26', now)).toBe('This card has expired');
    expect(validateExpiry('13/28', now)).toMatch(/Month/);
    expect(validateExpiry('1/2', now)).toMatch(/MM\/YY/);
  });
});

describe('validateCvv', () => {
  it('needs 3 digits for visa and 4 for amex', () => {
    expect(validateCvv('123', '4242424242424242')).toBeUndefined();
    expect(validateCvv('123', '378282246310005')).toMatch(/4-digit/);
    expect(validateCvv('1234', '378282246310005')).toBeUndefined();
  });
});

describe('validateAmount', () => {
  it('respects per-currency limits', () => {
    expect(validateAmount('0.25', 'USD')).toMatch(/Minimum/);
    expect(validateAmount('500001', 'INR')).toMatch(/Maximum/);
    expect(validateAmount('2499.50', 'INR')).toBeUndefined();
  });

  it('rejects more than two decimals', () => {
    expect(validateAmount('10.999', 'USD')).toMatch(/2 decimals/);
  });
});

describe('validateHolderName', () => {
  it('allows common name characters only', () => {
    expect(validateHolderName("Anne-Marie O'Neil")).toBeUndefined();
    expect(validateHolderName('R2D2')).toMatch(/letters/);
    expect(validateHolderName(' ')).toMatch(/Enter/);
  });
});

describe('validateForm', () => {
  it('reports every empty field', () => {
    const empty = { holderName: '', cardNumber: '', expiry: '', cvv: '', amount: '', currency: 'INR' as const };
    expect(Object.keys(validateForm(empty)).sort()).toEqual(['amount', 'cardNumber', 'cvv', 'expiry', 'holderName']);
  });
});