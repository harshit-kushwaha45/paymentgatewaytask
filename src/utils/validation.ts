import type { FormErrors, FormField, PaymentFormValues } from '../types/payment';
import { CARD_LABELS, cvvLengthFor, detectCardType, digitsOnly, passesLuhn, validCardLengths } from './card';
import { CURRENCIES, formatMoney, parseAmount } from './currency';
import { isExpired, parseExpiry } from './expiry';

const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]*$/;
const MAX_YEARS_AHEAD = 20;

export function validateHolderName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return 'Enter the name shown on the card';
  if (!NAME_PATTERN.test(name)) return 'Use letters, spaces, dots, hyphens or apostrophes only';
  if (name.replace(/[^A-Za-z]/g, '').length < 2) return 'Name looks too short';
  if (name.length > 26) return 'Name can be at most 26 characters';
  return undefined;
}

export function validateCardNumber(value: string): string | undefined {
  const digits = digitsOnly(value);
  if (!digits) return 'Enter your card number';

  const type = detectCardType(digits);
  if (type === 'unknown') {
    return digits.length < 2 ? 'Card number is incomplete' : 'We accept Visa, Mastercard and American Express';
  }

  const lengths = validCardLengths(type);
  if (!lengths.includes(digits.length)) {
    return digits.length < Math.min(...lengths)
      ? 'Card number is incomplete'
      : `${CARD_LABELS[type]} numbers have ${lengths.join(' or ')} digits`;
  }
  if (!passesLuhn(digits)) return 'This card number is not valid. Check for typos';
  return undefined;
}

export function validateExpiry(value: string, now = new Date()): string | undefined {
  if (!value) return 'Enter the expiry date';
  const parsed = parseExpiry(value);
  if (!parsed) return 'Use the MM/YY format';
  if (parsed.month < 1 || parsed.month > 12) return 'Month must be between 01 and 12';
  if (isExpired(parsed.month, parsed.year, now)) return 'This card has expired';
  if (parsed.year > now.getFullYear() + MAX_YEARS_AHEAD) return 'Expiry year looks wrong';
  return undefined;
}

export function validateCvv(value: string, cardNumber: string): string | undefined {
  const type = detectCardType(cardNumber);
  const expected = cvvLengthFor(type);
  if (!value) return 'Enter the security code';
  if (!/^\d+$/.test(value)) return 'Security code can only contain digits';
  if (value.length !== expected) {
    return type === 'amex'
      ? 'American Express uses a 4-digit code on the front'
      : `Security code must be ${expected} digits`;
  }
  return undefined;
}

export function validateAmount(value: string, currency: PaymentFormValues['currency']): string | undefined {
  if (!value) return 'Enter an amount';
  const amount = parseAmount(value);
  if (Number.isNaN(amount)) return 'Enter a valid amount, up to 2 decimals';
  const { min, max } = CURRENCIES[currency];
  if (amount < min) return `Minimum amount is ${formatMoney(min, currency)}`;
  if (amount > max) return `Maximum amount is ${formatMoney(max, currency)}`;
  return undefined;
}

export function validateField(field: FormField, values: PaymentFormValues): string | undefined {
  switch (field) {
    case 'holderName':
      return validateHolderName(values.holderName);
    case 'cardNumber':
      return validateCardNumber(values.cardNumber);
    case 'expiry':
      return validateExpiry(values.expiry);
    case 'cvv':
      return validateCvv(values.cvv, values.cardNumber);
    case 'amount':
      return validateAmount(values.amount, values.currency);
  }
}

export const FORM_FIELDS: FormField[] = ['cardNumber', 'holderName', 'expiry', 'cvv', 'amount'];

export function validateForm(values: PaymentFormValues): FormErrors {
  const errors: FormErrors = {};
  for (const field of FORM_FIELDS) {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}