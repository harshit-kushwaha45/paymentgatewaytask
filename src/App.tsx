import { useState } from 'react';
import { CheckoutSummary } from './components/CheckoutSummary';
import { PaymentForm } from './components/PaymentForm';
import { usePaymentForm } from './hooks/usePaymentForm';

export default function App() {
  const form = usePaymentForm();
  const [cvvFocused, setCvvFocused] = useState(false);

  return (
    <main className="mx-auto w-full max-w-160 px-2.5 py-8 sm:px-6 lg:max-w-280">
      <section
        aria-labelledby="checkout-title"
        className="grid overflow-hidden rounded-[20px] border border-line bg-surface shadow-panel lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]"
      >
        <CheckoutSummary values={form.values} flipped={cvvFocused} />
        <div className="flex flex-col px-4.5 py-6 sm:p-7 lg:px-11 lg:pt-9 lg:pb-10">
          <h1 id="checkout-title" className="text-[1.625rem] font-bold tracking-tight">
            Pay by card
          </h1>
          <PaymentForm
            form={form}
            offline={false}
            onSubmit={() => undefined}
            onCancelRetry={() => undefined}
            onCvvFocusChange={setCvvFocused}
          />
        </div>
      </section>
    </main>
  );
}