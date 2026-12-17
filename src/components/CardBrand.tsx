import type { CardType } from '../types/payment';
import { CARD_LABELS } from '../utils/card';
import { cx } from '../utils/cx';

function Mark({ type, small }: { type: CardType; small?: boolean }) {
  switch (type) {
    case 'visa':
      return (
        <span className={cx('font-extrabold italic tracking-wide', small ? 'text-sm' : 'text-[1.35rem]')}>VISA</span>
      );
    case 'mastercard':
      return (
        <svg className={small ? 'h-5 w-7.5' : 'h-7.5 w-11.5'} viewBox="0 0 38 24" aria-hidden="true">
          <circle cx="14" cy="12" r="9" fill="#eb001b" />
          <circle cx="24" cy="12" r="9" fill="#f79e1b" />
          <path d="M19 4.4a9 9 0 0 1 0 15.2 9 9 0 0 1 0-15.2Z" fill="#ff5f00" />
        </svg>
      );
    case 'amex':
      return (
        <span
          className={cx(
            'rounded font-extrabold tracking-wider border-current',
            small ? 'border px-0.5 text-[0.625rem]' : 'border-[1.5px] px-1.5 py-0.5 text-[0.95rem]',
          )}
        >
          AMEX
        </span>
      );
    default:
      return null;
  }
}

export function CardBrand({ type, variant = 'badge' }: { type: CardType; variant?: 'badge' | 'card' }) {
  if (type === 'unknown') return null;

  if (variant === 'card') {
    return (
      <span aria-hidden="true">
        <Mark type={type} />
      </span>
    );
  }

  return (
    <span
      className={cx(
        'inline-flex h-6.5 min-w-10.5 animate-pop items-center justify-center rounded-md border border-line bg-white px-1.5',
        type === 'visa' && 'text-[#1a3a9c]',
        type === 'amex' && 'text-[#1d6b73]',
      )}
    >
      <Mark type={type} small />
      <span className="sr-only">{CARD_LABELS[type]} detected</span>
    </span>
  );
}