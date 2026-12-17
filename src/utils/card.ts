import type { CardType } from '../types/payment';

interface CardRule {
  type: Exclude<CardType, 'unknown'>;
  pattern: RegExp;
  lengths: number[];
  cvvLength: number;
  gaps: number[];
}

const CARD_RULES: CardRule[] = [
  { type: 'amex', pattern: /^3[47]/, lengths: [15], cvvLength: 4, gaps: [4, 10] },
  {
    type: 'mastercard',
    pattern: /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/,
    lengths: [16],
    cvvLength: 3,
    gaps: [4, 8, 12],
  },
  { type: 'visa', pattern: /^4/, lengths: [13, 16, 19], cvvLength: 3, gaps: [4, 8, 12, 16] },
];

const DEFAULT_GAPS = [4, 8, 12, 16];

export const CARD_LABELS: Record<CardType, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  unknown: 'Card',
};

export const CARD_SHORT_LABELS: Record<CardType, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'Amex',
  unknown: 'Card',
};

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function ruleFor(type: CardType): CardRule | undefined {
  return CARD_RULES.find((rule) => rule.type === type);
}

export function detectCardType(value: string): CardType {
  const digits = digitsOnly(value);
  if (!digits) return 'unknown';
  return CARD_RULES.find((rule) => rule.pattern.test(digits))?.type ?? 'unknown';
}

export function maxCardLength(type: CardType): number {
  const rule = ruleFor(type);
  return rule ? Math.max(...rule.lengths) : 19;
}

export function validCardLengths(type: CardType): number[] {
  return ruleFor(type)?.lengths ?? [];
}

export function cvvLengthFor(type: CardType): number {
  return ruleFor(type)?.cvvLength ?? 3;
}

function group(chars: string, gaps: number[]): string {
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    if (gaps.includes(i)) out += ' ';
    out += chars[i];
  }
  return out;
}

export function formatCardNumber(value: string): string {
  const type = detectCardType(value);
  const digits = digitsOnly(value).slice(0, maxCardLength(type));
  return group(digits, ruleFor(type)?.gaps ?? DEFAULT_GAPS);
}

export function passesLuhn(value: string): boolean {
  const digits = digitsOnly(value);
  if (!digits) return false;

  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function lastFour(value: string): string {
  return digitsOnly(value).slice(-4);
}

export function previewCardNumber(value: string): string {
  const type = detectCardType(value);
  const length = type === 'amex' ? 15 : 16;
  const digits = digitsOnly(value).slice(0, maxCardLength(type));
  const padded = digits.length >= length ? digits : digits.padEnd(length, '•');
  return group(padded, ruleFor(type)?.gaps ?? DEFAULT_GAPS);
}

/** Keeps the caret next to the same digit after spaces are inserted or removed. */
export function caretAfterFormat(raw: string, caret: number, formatted: string): number {
  const digitsBeforeCaret = digitsOnly(raw.slice(0, caret)).length;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (seen === digitsBeforeCaret) return i;
    if (/\d/.test(formatted[i])) seen++;
  }
  return formatted.length;
}