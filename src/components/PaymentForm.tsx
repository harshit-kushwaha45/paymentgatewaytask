import { useEffect, useRef, type FormEvent } from 'react';
import type { PaymentFormController } from '../hooks/usePaymentForm';
import type { PaymentFormValues } from '../types/payment';
import { detectCardType } from '../utils/card';
import { formatMoney, parseAmount } from '../utils/currency';
import { shortId } from '../utils/transaction';
import { AmountInput } from './AmountInput';
import { Button } from './Button';
import { CardInput } from './CardInput';
import { LockIcon, RetryIcon } from './icons';
import { TestCards } from './TestCards';
import { TextField } from './TextField';

export interface RetryContext {
  transactionId: string;
  nextAttempt: number;
  maxAttempts: number;
}

interface PaymentFormProps {
  form: PaymentFormController;
  retry?: RetryContext | null;
  offline: boolean;
  focusOnMount?: boolean;
  onSubmit: (values: PaymentFormValues) => void;
  onCancelRetry: () => void;
  onCvvFocusChange: (focused: boolean) => void;
}

export function PaymentForm(props: PaymentFormProps) {
  const { form, retry, offline, focusOnMount, onSubmit, onCancelRetry, onCvvFocusChange } = props;
  const { values, visibleErrors, isValid } = form;
  const firstFieldRef = useRef<HTMLDivElement>(null);
  const cardType = detectCardType(values.cardNumber);

  useEffect(() => {
    if (focusOnMount) firstFieldRef.current?.querySelector('input')?.focus();
  }, [focusOnMount]);

  const amount = parseAmount(values.amount);
  const payLabel = Number.isNaN(amount) || amount <= 0 ? 'Pay' : `Pay ${formatMoney(amount, values.currency)}`;
  const canSubmit = isValid && !offline;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) {
      form.touchAll();
      return;
    }
    if (offline) return;
    onSubmit(values);
  };

  return (
    <form
      className="grid gap-4.5 pt-7"
      onSubmit={handleSubmit}
      noValidate
      aria-describedby={retry ? 'retry-note' : undefined}
    >
      {retry && (
        <div
          className="flex items-start gap-2.5 rounded-lg bg-warning-soft px-3.5 py-3 text-sm text-warning-ink"
          id="retry-note"
        >
          <RetryIcon width={18} height={18} className="mt-0.5 shrink-0" />
          <p className="flex-1">
            Retrying payment <strong>{shortId(retry.transactionId)}</strong>, attempt {retry.nextAttempt} of{' '}
            {retry.maxAttempts}. Update your card details and pay again.
          </p>
          <Button variant="link" onClick={onCancelRetry}>
            Cancel
          </Button>
        </div>
      )}

      <div ref={firstFieldRef}>
        <CardInput
          value={values.cardNumber}
          error={visibleErrors.cardNumber}
          onChange={(v) => form.setField('cardNumber', v)}
          onBlur={() => form.markTouched('cardNumber')}
        />
      </div>

      <TextField
        id="holder-name"
        name="ccname"
        label="Name on card"
        autoComplete="cc-name"
        placeholder="As printed on the card"
        autoCapitalize="words"
        spellCheck={false}
        value={values.holderName}
        error={visibleErrors.holderName}
        onChange={(e) => form.setField('holderName', e.target.value)}
        onBlur={() => form.markTouched('holderName')}
      />

      <div className="grid grid-cols-2 items-start gap-3.5">
        <TextField
          id="expiry"
          name="cc-exp"
          label="Expiry date"
          autoComplete="cc-exp"
          inputMode="numeric"
          placeholder="MM/YY"
          maxLength={5}
          value={values.expiry}
          error={visibleErrors.expiry}
          onChange={(e) => form.setField('expiry', e.target.value)}
          onBlur={() => form.markTouched('expiry')}
        />
        <TextField
          id="cvv"
          name="cvc"
          label={cardType === 'amex' ? 'CID' : 'CVV'}
          autoComplete="cc-csc"
          inputMode="numeric"
          type="password"
          placeholder={cardType === 'amex' ? '4 digits' : '3 digits'}
          maxLength={4}
          value={values.cvv}
          error={visibleErrors.cvv}
          hint={cardType === 'amex' ? 'On the front of your card' : 'On the back of your card'}
          onChange={(e) => form.setField('cvv', e.target.value)}
          onFocus={() => onCvvFocusChange(true)}
          onBlur={() => {
            onCvvFocusChange(false);
            form.markTouched('cvv');
          }}
        />
      </div>

      <AmountInput
        amount={values.amount}
        currency={values.currency}
        error={visibleErrors.amount}
        locked={Boolean(retry)}
        onAmountChange={(v) => form.setField('amount', v)}
        onCurrencyChange={form.setCurrency}
        onBlur={() => form.markTouched('amount')}
      />

      <Button
        type="submit"
        className="mt-1.5 h-13 rounded-xl text-base font-bold tabular-nums active:translate-y-px"
        disabled={!canSubmit}
        aria-describedby="pay-status"
      >
        <LockIcon width={18} height={18} />
        {payLabel}
      </Button>
      <p id="pay-status" className="-mt-1.5 text-center text-[0.8125rem] text-muted">
        {offline
          ? "You're offline. Reconnect to pay."
          : isValid
            ? 'Your card details are sent over an encrypted connection.'
            : 'Complete every field to continue.'}
      </p>

      <TestCards onPick={form.fill} />
    </form>
  );
}