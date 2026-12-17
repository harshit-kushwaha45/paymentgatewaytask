import type { Currency } from '../types/payment';
import { CURRENCIES, CURRENCY_CODES } from '../utils/currency';
import { cx } from '../utils/cx';
import { describedBy } from '../utils/field';
import { FieldMessage } from './TextField';

interface AmountInputProps {
  amount: string;
  currency: Currency;
  error?: string;
  locked?: boolean;
  onAmountChange: (value: string) => void;
  onCurrencyChange: (currency: Currency) => void;
  onBlur: () => void;
}

export function AmountInput({
  amount,
  currency,
  error,
  locked,
  onAmountChange,
  onCurrencyChange,
  onBlur,
}: AmountInputProps) {
  const hint = locked ? "The amount can't change while retrying the same transaction." : undefined;

  return (
    <div className="grid gap-1.5">
      <label htmlFor="amount" className="text-sm font-semibold text-ink-soft">
        Amount
      </label>
      <div
        className={cx(
          'flex rounded-lg border bg-field transition-[border-color,box-shadow] focus-within:border-ink focus-within:shadow-[0_0_0_3px_var(--ring)]',
          error ? 'border-danger' : 'border-line-strong',
          locked && 'bg-surface-muted',
        )}
      >
        <span className="grid place-items-center pl-3.5 font-semibold text-muted" aria-hidden="true">
          {CURRENCIES[currency].symbol}
        </span>
        <input
          id="amount"
          name="amount"
          className="h-12 min-w-0 flex-1 bg-transparent pl-1.5 text-base font-semibold tabular-nums placeholder:font-normal placeholder:text-placeholder focus:outline-none read-only:text-muted"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={amount}
          readOnly={locked}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy('amount', error, hint)}
          onChange={(e) => onAmountChange(e.target.value)}
          onBlur={onBlur}
        />
        <label htmlFor="currency" className="sr-only">
          Currency
        </label>
        <select
          id="currency"
          name="currency"
          className="select-chevron appearance-none rounded-r-lg border-l border-line bg-transparent pr-8.5 pl-3.5 font-semibold focus-visible:-outline-offset-2 disabled:bg-none disabled:pr-3.5 disabled:text-muted"
          value={currency}
          disabled={locked}
          onChange={(e) => onCurrencyChange(e.target.value as Currency)}
        >
          {CURRENCY_CODES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </div>
      <FieldMessage id="amount" error={error} hint={hint} />
    </div>
  );
}