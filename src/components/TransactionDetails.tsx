import type { Transaction } from '../types/payment';
import { CARD_LABELS } from '../utils/card';
import { formatMoney } from '../utils/currency';
import { cx } from '../utils/cx';
import { formatDateTime } from '../utils/transaction';
import { CopyButton } from './CopyButton';
import { Receipt } from './Receipt';
import { StatusBadge } from './StatusBadge';

const DOT: Record<string, string> = { success: 'bg-success', failed: 'bg-danger', timeout: 'bg-warning' };

export function TransactionDetails({ transaction }: { transaction: Transaction }) {
  const card = transaction.last4
    ? `${CARD_LABELS[transaction.cardType]} ending ${transaction.last4}`
    : CARD_LABELS[transaction.cardType];

  const rows = [
    { label: 'Transaction ID', value: transaction.id, mono: true },
    { label: 'Card', value: card },
    { label: 'Card holder', value: transaction.holderName || '—' },
    { label: 'Created', value: formatDateTime(transaction.createdAt) },
    { label: 'Last updated', value: formatDateTime(transaction.updatedAt) },
    ...(transaction.authCode ? [{ label: 'Approval code', value: transaction.authCode, mono: true }] : []),
    ...(transaction.failureReason && transaction.status !== 'success'
      ? [{ label: 'Reason', value: transaction.failureReason }]
      : []),
  ];

  return (
    <div>
      <div className="flex items-center justify-between gap-3 pt-2 pb-1">
        <span className="text-[1.75rem] font-bold tracking-tight tabular-nums">
          {formatMoney(transaction.amount, transaction.currency)}
        </span>
        <StatusBadge status={transaction.status} />
      </div>

      <Receipt rows={rows} className="mt-4" />

      {transaction.attempts.length > 0 && (
        <>
          <h3 className="mt-5.5 text-sm font-bold">Attempts</h3>
          <ol className="mt-2.5">
            {transaction.attempts.map((a, i) => (
              <li key={`${a.attempt}-${a.at}`} className="relative grid grid-cols-[14px_1fr] gap-3 pb-3.5">
                {i < transaction.attempts.length - 1 && (
                  <span className="absolute top-4 bottom-0 left-1.5 w-0.5 bg-line" aria-hidden="true" />
                )}
                <span
                  className={cx(
                    'mt-0.5 size-3.5 rounded-full border-3 border-surface ring-1 ring-line-strong',
                    DOT[a.status] ?? 'bg-muted',
                  )}
                  aria-hidden="true"
                />
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    Attempt {a.attempt} <StatusBadge status={a.status} />
                  </p>
                  <p className="text-[0.8125rem] text-muted">
                    {a.message} · {formatDateTime(a.at)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      <div className="mt-5 flex justify-end">
        <CopyButton value={transaction.id} label="Copy ID" />
      </div>
    </div>
  );
}