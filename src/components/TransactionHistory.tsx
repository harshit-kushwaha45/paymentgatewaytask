import { useMemo, useState } from 'react';
import { useNow } from '../hooks/useNow';
import { usePaymentStore } from '../store/paymentStore';
import type { HistoryFilter } from '../types/payment';
import { CARD_SHORT_LABELS } from '../utils/card';
import { formatMoney } from '../utils/currency';
import { cx } from '../utils/cx';
import { countByStatus, filterHistory } from '../utils/history';
import { formatDateTime, formatRelative, shortId } from '../utils/transaction';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { HistoryFilters } from './HistoryFilters';
import { ChevronIcon, ReceiptIcon } from './icons';
import { StatusBadge } from './StatusBadge';
import { TransactionDetails } from './TransactionDetails';

const rowGrid = 'md:grid-cols-[1.2fr_1fr_1.4fr_1fr_0.9fr_16px] md:gap-4';

export function TransactionHistory() {
  const history = usePaymentStore((s) => s.history);
  const selectedId = usePaymentStore((s) => s.selectedId);
  const select = usePaymentStore((s) => s.selectTransaction);
  const clearHistory = usePaymentStore((s) => s.clearHistory);
  const activeId = usePaymentStore((s) => s.active?.transactionId);
  const [confirmClear, setConfirmClear] = useState(false);
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [query, setQuery] = useState('');
  const now = useNow();

  const counts = useMemo(() => countByStatus(history), [history]);
  const visible = useMemo(() => filterHistory(history, filter, query), [history, filter, query]);
  const selected = history.find((t) => t.id === selectedId) ?? null;

  return (
    <section
      className="overflow-hidden rounded-[20px] border border-line bg-surface shadow-panel"
      aria-labelledby="history-title"
    >
      <header className="flex items-end justify-between gap-4 px-4.5 pt-6 pb-4.5 sm:px-7">
        <div>
          <h2 id="history-title" className="text-xl font-bold tracking-tight">
            Transactions
          </h2>
          <p className="text-sm text-muted">
            {history.length === 0 ? 'Nothing yet' : `${history.length} saved on this device`}
          </p>
        </div>
        {history.length > 0 && (
          <Button variant="link" onClick={() => setConfirmClear(true)}>
            Clear history
          </Button>
        )}
      </header>

      {history.length === 0 ? (
        <div className="grid justify-items-center gap-1 px-7 pt-7 pb-12 text-center text-[0.9375rem] text-muted">
          <span
            className="mb-2 grid size-12 place-items-center rounded-xl border border-line bg-surface-muted text-ink-soft"
            aria-hidden="true"
          >
            <ReceiptIcon width={22} height={22} />
          </span>
          <p className="font-bold text-ink">No payments yet</p>
          <p>Every attempt shows up here, including declined and timed out ones.</p>
        </div>
      ) : (
        <>
          <HistoryFilters
            filter={filter}
            counts={counts}
            query={query}
            onFilterChange={setFilter}
            onQueryChange={setQuery}
          />

          <div
            className={cx(
              'hidden border-y border-line bg-surface-muted px-7 py-2.5 text-xs font-semibold text-muted md:grid',
              rowGrid,
            )}
            aria-hidden="true"
          >
            <span>Amount</span>
            <span>Reference</span>
            <span>Card</span>
            <span>Status</span>
            <span>When</span>
          </div>

          {visible.length === 0 ? (
            <p className="px-7 pt-8 pb-10 text-center text-[0.9375rem] text-muted" role="status">
              No transactions match. Try another filter or search.
            </p>
          ) : (
            <ul className="max-h-130 divide-y divide-line overflow-y-auto border-t border-line md:border-t-0">
              {visible.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => select(t.id)}
                    aria-label={`${formatMoney(t.amount, t.currency)}, ${t.status}, ${formatDateTime(t.updatedAt)}. View details`}
                    className={cx(
                      'group grid w-full grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-x-3 gap-y-1 px-4.5 py-3.5 text-left text-sm transition-colors hover:bg-hover focus-visible:-outline-offset-2 sm:px-7',
                      rowGrid,
                      t.id === activeId && 'bg-info-soft shadow-[inset_3px_0_0_var(--focus)]',
                    )}
                  >
                    <span className="text-[0.9375rem] font-bold tabular-nums">{formatMoney(t.amount, t.currency)}</span>
                    <span className="hidden truncate font-mono text-[0.8125rem] text-muted md:block">
                      {shortId(t.id)}
                    </span>
                    <span className="order-3 truncate text-muted md:order-none md:text-ink-soft">
                      <span className="font-mono md:hidden">{shortId(t.id)} · </span>
                      {CARD_SHORT_LABELS[t.cardType]} ···· {t.last4}
                    </span>
                    <span className="justify-self-end md:justify-self-start">
                      <StatusBadge status={t.status} />
                    </span>
                    <time
                      className="order-4 justify-self-end text-[0.8125rem] text-muted md:order-none md:justify-self-start"
                      dateTime={t.updatedAt}
                      title={formatDateTime(t.updatedAt)}
                    >
                      {formatRelative(t.updatedAt, now)}
                    </time>
                    <ChevronIcon
                      width={16}
                      height={16}
                      className="row-span-2 text-line-strong transition group-hover:translate-x-0.5 group-hover:text-ink md:row-span-1"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <Dialog open={selected !== null} title="Transaction details" onClose={() => select(null)}>
        {selected && <TransactionDetails transaction={selected} />}
      </Dialog>

      <Dialog open={confirmClear} title="Clear history?" size="sm" onClose={() => setConfirmClear(false)}>
        <p className="text-ink-soft">
          This removes all {history.length} saved transactions from this device. It can't be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => setConfirmClear(false)}>
            Keep history
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              clearHistory();
              setConfirmClear(false);
            }}
          >
            Clear history
          </Button>
        </div>
      </Dialog>
    </section>
  );
}