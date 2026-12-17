import { digitsOnly } from './card';

export function formatExpiry(value: string, previous = ''): string {
  let digits = digitsOnly(value).slice(0, 4);

  if (digits.length === 1 && Number(digits) > 1) digits = `0${digits}`;

  const deletingSlash = previous.endsWith('/') && value.length < previous.length;
  if (digits.length === 2 && deletingSlash) return digits.slice(0, 1);
  if (digits.length >= 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

export function parseExpiry(value: string): { month: number; year: number } | null {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return null;
  return { month: Number(match[1]), year: 2000 + Number(match[2]) };
}

export function isExpired(month: number, year: number, now = new Date()): boolean {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year < currentYear || (year === currentYear && month < currentMonth);
}