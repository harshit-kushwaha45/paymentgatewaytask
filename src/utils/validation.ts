import type { FormErrors, FormField, PaymentFormValues } from '../types/payment';
import { CARD_LABELS, cvvLengthFor, detectCardType, digitsOnly, validCardLengths } from './card';
import { CURRENCIES, formatMoney, parseAmount } from './currency';
import { isExpired, parseExpiry } from './expiry';

const NAME_ALLOWED = /[A-Za-z .'-]/;
const MAX_YEARS_AHEAD = 20;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function quoteList(chars: string[]): string {
  const unique = [...new Set(chars)].map((c) => `"${c}"`);
  return unique.length === 1 ? unique[0] : `${unique.slice(0, -1).join(', ')} and ${unique.at(-1)}`;
}

export function validateHolderName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return 'Enter the name exactly as it is printed on the card';

  const bad = [...name].filter((c) => !NAME_ALLOWED.test(c));
  if (bad.length) {
    return `Remove ${quoteList(bad)}. A name can only have letters, spaces, dots (.), hyphens (-) and apostrophes (')`;
  }
  if (!/^[A-Za-z]/.test(name)) return 'Name must start with a letter';
  if (name.replace(/[^A-Za-z]/g, '').length < 2) return 'Name is too short. Enter at least 2 letters';
  if (name.length > 26) return `Name is ${name.length} characters long. Cards print at most 26, so shorten it`;
  return undefined;
}

export function validateCardNumber(value: string): string | undefined {
  const digits = digitsOnly(value);
  if (!digits) return 'Enter the 15 or 16 digit number from the front of your card';

  const type = detectCardType(digits);
  if (type === 'unknown') {
    if (digits.length < 2) return 'Keep typing, the card number is too short';
    return `Cards starting with ${digits.slice(0, 2)} are not accepted. Visa starts with 4, Mastercard with 51-55 or 22-27, Amex with 34 or 37`;
  }

  const lengths = validCardLengths(type);
  const label = CARD_LABELS[type];
  if (!lengths.includes(digits.length)) {
    const target = lengths.find((l) => l > digits.length) ?? Math.max(...lengths);
    return digits.length < target
      ? `${label} numbers have ${target} digits. You have entered ${digits.length}, ${target - digits.length} more to go`
      : `${label} numbers have ${lengths.join(' or ')} digits, but you have entered ${digits.length}`;
  }
  return undefined;
}

export function validateExpiry(value: string, now = new Date()): string | undefined {
  if (!value) return 'Enter the expiry date in MM/YY format, for example 08/28';
  if (/^\d\d\/?\d?$/.test(value)) return 'Add the 2-digit year after the slash, for example 08/28';
  const parsed = parseExpiry(value);
  if (!parsed) return 'Use the MM/YY format, for example 08/28';
  if (parsed.month < 1 || parsed.month > 12) return `${value.slice(0, 2)} is not a month. Use 01 to 12`;
  if (isExpired(parsed.month, parsed.year, now)) {
    return `This card expired in ${MONTHS[parsed.month - 1]} ${parsed.year}. Use a card that is still valid`;
  }
  if (parsed.year > now.getFullYear() + MAX_YEARS_AHEAD) {
    return `${parsed.year} is too far in the future. Check the year printed on your card`;
  }
  return undefined;
}

export function validateCvv(value: string, cardNumber: string): string | undefined {
  const type = detectCardType(cardNumber);
  const expected = cvvLengthFor(type);
  const where = type === 'amex' ? 'printed on the front of your Amex card' : 'on the back of your card';
  if (!value) return `Enter the ${expected}-digit security code ${where}`;
  if (!/^\d+$/.test(value)) return 'Security code can only contain numbers';
  if (value.length !== expected) {
    return `${type === 'amex' ? 'Amex' : 'The'} security code has ${expected} digits, you have entered ${value.length}`;
  }
  return undefined;
}

export function validateAmount(value: string, currency: PaymentFormValues['currency']): string | undefined {
  if (!value) return `Enter the amount you want to pay in ${currency}`;
  if (value.endsWith('.')) return 'Add digits after the decimal point, or remove the point';
  const amount = parseAmount(value);
  if (Number.isNaN(amount)) return 'Enter a number with at most 2 decimal places, for example 2499.50';
  if (amount === 0) return 'Amount must be more than zero';
  const { min, max } = CURRENCIES[currency];
  if (amount < min)
    return `Minimum payment is ${formatMoney(min, currency)}, you entered ${formatMoney(amount, currency)}`;
  if (amount > max)
    return `Maximum payment is ${formatMoney(max, currency)}, you entered ${formatMoney(amount, currency)}`;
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
