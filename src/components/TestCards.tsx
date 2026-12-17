import type { PaymentFormValues } from '../types/payment';

interface TestCard {
  label: string;
  note: string;
  values: Partial<PaymentFormValues>;
}

const nextYear = String((new Date().getFullYear() + 2) % 100).padStart(2, '0');

const CARDS: TestCard[] = [
  { label: 'Visa', note: 'Random outcome', values: { cardNumber: '4242424242424242', cvv: '123' } },
  { label: 'Mastercard', note: 'Random outcome', values: { cardNumber: '5555555555554444', cvv: '123' } },
  { label: 'Amex', note: 'Random outcome', values: { cardNumber: '378282246310005', cvv: '1234' } },
  { label: 'Visa', note: 'Always declined', values: { cardNumber: '4000000000000002', cvv: '123' } },
  { label: 'Visa', note: 'Insufficient funds', values: { cardNumber: '4000000000009995', cvv: '123' } },
  { label: 'Visa', note: 'Always times out', values: { cardNumber: '4000000000007775', cvv: '123' } },
];

export function TestCards({ onPick }: { onPick: (values: Partial<PaymentFormValues>) => void }) {
  return (
    <details className="border-t border-dashed border-line pt-3.5 text-sm">
      <summary className="w-fit cursor-pointer font-semibold text-muted hover:text-ink">Use a test card</summary>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {CARDS.map((card) => (
          <li key={card.values.cardNumber}>
            <button
              type="button"
              className="grid w-full gap-0.5 rounded-lg border border-line bg-surface-muted px-3 py-2.5 text-left transition-colors hover:border-line-strong hover:bg-field"
              onClick={() => onPick({ holderName: 'Asha Verma', expiry: `08/${nextYear}`, ...card.values })}
            >
              <span className="text-[0.8125rem] font-semibold">
                {card.label} ···· {card.values.cardNumber?.slice(-4)}
              </span>
              <span className="text-xs text-muted">{card.note}</span>
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}