import type { PaymentFormValues } from '../types/payment';
import { formatMoney, parseAmount } from '../utils/currency';
import { cx } from '../utils/cx';
import { CardPreview } from './CardPreview';
import { LockIcon } from './icons';

const POINTS = [
  'Card details never leave this page unencrypted',
  "Retries reuse one reference, so you're never charged twice",
];

export function CheckoutSummary({ values, flipped }: { values: PaymentFormValues; flipped: boolean }) {
  const amount = parseAmount(values.amount);
  const hasAmount = !Number.isNaN(amount) && amount > 0;

  return (
    <div className="stage-pattern flex flex-col gap-5 border-b border-line px-4 py-5 sm:p-7 lg:gap-8 lg:border-r lg:border-b-0 lg:px-9 lg:py-10">
      <CardPreview values={values} flipped={flipped} />

      <div className="grid gap-0.5 border-t border-line pt-4 lg:pt-6">
        <span className="text-sm font-medium text-muted">You're paying</span>
        <span
          className={cx(
            'text-[1.75rem] leading-tight font-bold tracking-tight tabular-nums transition-colors sm:text-4xl',
            !hasAmount && 'text-line-strong',
          )}
        >
          {formatMoney(hasAmount ? amount : 0, values.currency)}
        </span>
      </div>

      <ul className="mt-auto hidden gap-2.5 text-[0.8125rem] text-muted lg:grid">
        {POINTS.map((point) => (
          <li key={point} className="flex items-start gap-2">
            <LockIcon width={16} height={16} className="mt-px shrink-0" />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}