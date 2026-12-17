import type { Currency } from '../types/payment';

interface CurrencyConfig {
  symbol: string;
  locale: string;
  min: number;
  max: number;
}

export const CURRENCIES: Record<Currency, CurrencyConfig> = {
  INR: { symbol: '₹', locale: 'en-IN', min: 1, max: 500000 },
  USD: { symbol: '$', locale: 'en-US', min: 0.5, max: 10000 },
};

export const CURRENCY_CODES = Object.keys(CURRENCIES) as Currency[];

export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(CURRENCIES[currency].locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

/** Allows only a number with up to two decimals while typing, e.g. "1250." or "99.5". */
export function sanitizeAmount(value: string): string {
  const cleaned = value.replace(/,/g, '').replace(/[^\d.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  const trimmedWhole = whole.replace(/^0+(?=\d)/, '').slice(0, 9);
  if (rest.length === 0) return trimmedWhole;
  return `${trimmedWhole || '0'}.${rest.join('').slice(0, 2)}`;
}

export function parseAmount(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return NaN;
  return Number(value);
}