import type { CSSProperties } from 'react';
import type { CardType, PaymentFormValues } from '../types/payment';
import { detectCardType, previewCardNumber } from '../utils/card';
import { cx } from '../utils/cx';
import { CardBrand } from './CardBrand';

const CARD_BACKGROUNDS: Record<CardType, string> = {
  unknown: 'linear-gradient(135deg, #3a3d45 0%, #17191e 100%)',
  visa: 'linear-gradient(135deg, #2546a8 0%, #101e55 100%)',
  mastercard: 'linear-gradient(135deg, #3b3532 0%, #121110 100%)',
  amex: 'linear-gradient(135deg, #3d8a8f 0%, #16494f 100%)',
};

const face = 'card-face absolute inset-0 flex flex-col overflow-hidden rounded-2xl text-[#f6f4ef] shadow-card';

export function CardPreview({ values, flipped }: { values: PaymentFormValues; flipped: boolean }) {
  const type = detectCardType(values.cardNumber);
  const name = values.holderName.trim().toUpperCase() || 'YOUR NAME';
  const cvvMask = values.cvv ? '•'.repeat(values.cvv.length) : type === 'amex' ? '••••' : '•••';
  const style = { '--card-bg': CARD_BACKGROUNDS[type] } as CSSProperties;

  return (
    <div className="flex justify-center perspective-[1200px]" aria-hidden="true">
      <div
        className={cx('card-3d relative aspect-[1.586] w-full max-w-90', flipped && type !== 'amex' && 'rotate-y-180')}
        style={style}
      >
        <div className={cx(face, 'px-4.5 py-4 sm:px-6 sm:py-5.5')}>
          <div className="flex h-8 items-center justify-between">
            <span className="card-chip h-7.5 w-10 rounded-md" />
            <CardBrand type={type} variant="card" />
          </div>
          <div className="mt-auto font-mono text-[clamp(1.05rem,4.6vw,1.35rem)] tracking-[0.06em] whitespace-nowrap [word-spacing:0.1em] text-shadow-sm">
            {previewCardNumber(values.cardNumber)}
          </div>
          <div className="mt-4.5 flex justify-between gap-4">
            <div className="flex min-w-0 flex-col">
              <span className="text-[0.625rem] tracking-[0.08em] uppercase opacity-65">Card holder</span>
              <span className="truncate font-mono text-sm">{name}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[0.625rem] tracking-[0.08em] uppercase opacity-65">Expires</span>
              <span className="font-mono text-sm">{values.expiry || 'MM/YY'}</span>
            </div>
          </div>
          {type === 'amex' && (
            <span className="absolute top-[46%] right-6.5 font-mono text-xs opacity-80">{cvvMask}</span>
          )}
        </div>

        <div className={cx(face, 'rotate-y-180 py-5.5')}>
          <span className="block h-10.5 bg-[#0b0c0f]" />
          <div className="signature-strip mx-6 mt-5 flex h-9 items-center justify-end rounded pr-3">
            <span className="font-mono tracking-[0.12em] text-[#15171c] italic">{cvvMask}</span>
          </div>
          <p className="mx-6 mt-2 text-right text-[0.6875rem] opacity-70">Security code</p>
        </div>
      </div>
    </div>
  );
}