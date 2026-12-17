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
    expect(validateCardNumber('6011 1111 1111 1117')).toMatch(/starting with 60 are not accepted/);
  });

  it('flags incomplete numbers and accepts any full-length number', () => {
    expect(validateCardNumber('4111 2222 3333 4444')).toBeUndefined();
    expect(validateCardNumber('4242 4242')).toBe('Visa numbers have 13 digits. You have entered 8, 5 more to go');
  });
});

describe('validateExpiry', () => {
  it('accepts the current month', () => {
    expect(validateExpiry('12/26', now)).toBeUndefined();
  });

  it('rejects past dates and bad months', () => {
    expect(validateExpiry('11/26', now)).toBe('This card expired in Nov 2026. Use a card that is still valid');
    expect(validateExpiry('13/28', now)).toBe('13 is not a month. Use 01 to 12');
    expect(validateExpiry('08/', now)).toMatch(/Add the 2-digit year/);
    expect(validateExpiry('1/2', now)).toMatch(/MM\/YY/);
  });
});

describe('validateCvv', () => {
  it('needs 3 digits for visa and 4 for amex', () => {
    expect(validateCvv('123', '4242424242424242')).toBeUndefined();
    expect(validateCvv('123', '378282246310005')).toBe('Amex security code has 4 digits, you have entered 3');
    expect(validateCvv('1234', '378282246310005')).toBeUndefined();
  });
});

describe('validateAmount', () => {
  it('respects per-currency limits', () => {
    expect(validateAmount('0.25', 'USD')).toBe('Minimum payment is $0.50, you entered $0.25');
    expect(validateAmount('500001', 'INR')).toMatch(/Maximum/);
    expect(validateAmount('2499.50', 'INR')).toBeUndefined();
  });

  it('rejects more than two decimals', () => {
    expect(validateAmount('10.999', 'USD')).toMatch(/at most 2 decimal places/);
    expect(validateAmount('10.', 'USD')).toMatch(/after the decimal point/);
  });
});

describe('validateHolderName', () => {
  it('allows common name characters only', () => {
    expect(validateHolderName("Anne-Marie O'Neil")).toBeUndefined();
    expect(validateHolderName('R2D2')).toMatch(/^Remove "2"\./);
    expect(validateHolderName('Hardik@Gaur!')).toMatch(/^Remove "@" and "!"/);
    expect(validateHolderName(' ')).toMatch(/Enter/);
  });
});

describe('validateForm', () => {
  it('reports every empty field', () => {
    const empty = { holderName: '', cardNumber: '', expiry: '', cvv: '', amount: '', currency: 'INR' as const };
    expect(Object.keys(validateForm(empty)).sort()).toEqual(['amount', 'cardNumber', 'cvv', 'expiry', 'holderName']);
  });
});
