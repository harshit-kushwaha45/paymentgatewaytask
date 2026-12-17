import { useState } from 'react';
import { usePaymentFlow } from '../hooks/usePaymentFlow';
import { EMPTY_FORM, usePaymentForm } from '../hooks/usePaymentForm';
import { MAX_ATTEMPTS, usePaymentStore } from '../store/paymentStore';
import { CheckoutSummary } from './CheckoutSummary';
import { PaymentForm } from './PaymentForm';
import { StatusScreen } from './StatusScreen';

export function CheckoutPanel({ offline }: { offline: boolean }) {
  const status = usePaymentStore((s) => s.status);
  const active = usePaymentStore((s) => s.active);
  const failureKind = usePaymentStore((s) => s.failureKind);
  const message = usePaymentStore((s) => s.message);
  const authCode = usePaymentStore((s) => s.history.find((t) => t.id === s.active?.transactionId)?.authCode);
  const editForRetry = usePaymentStore((s) => s.editForRetry);
  const startNewPayment = usePaymentStore((s) => s.startNewPayment);
  const { pay, retry } = usePaymentFlow();
  const form = usePaymentForm();
  const [cvvFocused, setCvvFocused] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const showForm = status === 'idle' || !active;
  const retrying = status === 'idle' && active !== null;

  const startOver = () => {
    startNewPayment();
    form.reset(EMPTY_FORM);
  };

  return (
    <section
      id="checkout"
      aria-labelledby="checkout-title"
      className="grid overflow-hidden rounded-[20px] border border-line bg-surface shadow-panel lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]"
    >
      <CheckoutSummary values={showForm || !active ? form.values : active.values} flipped={showForm && cvvFocused} />

      <div className="flex flex-col px-4.5 py-6 sm:p-7 lg:min-h-160 lg:px-11 lg:pt-9 lg:pb-10">
        <header>
          <h1 id="checkout-title" className="text-[1.375rem] leading-tight font-bold tracking-tight sm:text-[1.625rem]">
            Pay by card
          </h1>
          <p className="mt-1.5 text-[0.9375rem] text-muted">Visa, Mastercard and American Express accepted.</p>
        </header>

        {showForm ? (
          <PaymentForm
            form={form}
            retry={
              retrying
                ? { transactionId: active.transactionId, nextAttempt: active.attempt + 1, maxAttempts: MAX_ATTEMPTS }
                : null
            }
            offline={offline}
            focusOnMount={hasSubmitted}
            onSubmit={(values) => {
              setCvvFocused(false);
              setHasSubmitted(true);
              void pay(values);
            }}
            onCancelRetry={startOver}
            onCvvFocusChange={setCvvFocused}
          />
        ) : (
          <StatusScreen
            status={status}
            payment={active}
            failureKind={failureKind}
            message={message}
            authCode={authCode}
            maxAttempts={MAX_ATTEMPTS}
            offline={offline}
            onRetry={retry}
            onEdit={editForRetry}
            onNewPayment={startOver}
          />
        )}
      </div>
    </section>
  );
}