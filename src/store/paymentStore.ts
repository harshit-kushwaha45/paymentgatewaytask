import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PaymentOutcome } from '../services/paymentService';
import type { FailureKind, PaymentFormValues, PaymentPayload, PaymentStatus, Transaction } from '../types/payment';
import { detectCardType, lastFour } from '../utils/card';
import { parseAmount } from '../utils/currency';
import { createTransactionId } from '../utils/id';
import { createSafeStorage } from '../utils/storage';
import { isTransaction, recoverInterrupted } from '../utils/transaction';

export const MAX_ATTEMPTS = 3;
const HISTORY_LIMIT = 50;

export interface ActivePayment {
  transactionId: string;
  attempt: number;
  values: PaymentFormValues;
}

interface PaymentState {
  status: PaymentStatus;
  active: ActivePayment | null;
  failureKind: FailureKind | null;
  message: string | null;
  history: Transaction[];
  selectedId: string | null;
  storageWarning: string | null;

  beginAttempt: (values: PaymentFormValues) => PaymentPayload | null;
  resolveAttempt: (transactionId: string, outcome: Exclude<PaymentOutcome, { status: 'cancelled' }>) => void;
  editForRetry: () => void;
  startNewPayment: () => void;
  selectTransaction: (id: string | null) => void;
  clearHistory: () => void;
  dismissStorageWarning: () => void;
}

export const canRetry = (active: ActivePayment | null) => active !== null && active.attempt < MAX_ATTEMPTS;

function upsert(history: Transaction[], next: Transaction): Transaction[] {
  const rest = history.filter((t) => t.id !== next.id);
  return [next, ...rest].slice(0, HISTORY_LIMIT);
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      active: null,
      failureKind: null,
      message: null,
      history: [],
      selectedId: null,
      storageWarning: null,

      beginAttempt: (values) => {
        const { status, active, history } = get();
        if (status === 'processing') return null;

        const isRetry = active !== null && status !== 'success';
        if (isRetry && !canRetry(active)) return null;

        const transactionId = isRetry ? active.transactionId : createTransactionId();
        const attempt = isRetry ? active.attempt + 1 : 1;
        // amount and currency are locked once a transaction id exists
        const amountSource = isRetry ? active.values : values;
        const finalValues = { ...values, amount: amountSource.amount, currency: amountSource.currency };
        const now = new Date().toISOString();
        const existing = history.find((t) => t.id === transactionId);

        const transaction: Transaction = {
          id: transactionId,
          amount: parseAmount(finalValues.amount),
          currency: finalValues.currency,
          status: 'processing',
          cardType: detectCardType(finalValues.cardNumber),
          last4: lastFour(finalValues.cardNumber),
          holderName: finalValues.holderName.trim(),
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
          attempts: existing?.attempts ?? [],
        };

        set({
          status: 'processing',
          active: { transactionId, attempt, values: finalValues },
          failureKind: null,
          message: null,
          history: upsert(history, transaction),
        });

        return {
          transactionId,
          attempt,
          amount: transaction.amount,
          currency: transaction.currency,
          card: {
            number: finalValues.cardNumber,
            holderName: transaction.holderName,
            expiry: finalValues.expiry,
            cvv: finalValues.cvv,
          },
        };
      },

      resolveAttempt: (transactionId, outcome) => {
        const { active, history } = get();
        if (!active || active.transactionId !== transactionId) return;

        const existing = history.find((t) => t.id === transactionId);
        const now = new Date().toISOString();
        const isSuccess = outcome.status === 'success';
        const message = isSuccess ? 'Payment approved' : outcome.reason;

        if (existing) {
          const updated: Transaction = {
            ...existing,
            status: outcome.status,
            updatedAt: now,
            authCode: isSuccess ? outcome.authCode : undefined,
            failureReason: isSuccess ? undefined : outcome.reason,
            attempts: [...existing.attempts, { attempt: active.attempt, status: outcome.status, message, at: now }],
          };
          set({ history: upsert(history, updated) });
        }

        set({
          status: outcome.status,
          failureKind: isSuccess ? null : outcome.kind,
          message: isSuccess ? null : outcome.message,
        });
      },

      editForRetry: () => {
        if (!canRetry(get().active)) return;
        set({ status: 'idle', message: null, failureKind: null });
      },

      startNewPayment: () => {
        if (get().status === 'processing') return;
        set({ status: 'idle', active: null, message: null, failureKind: null });
      },

      selectTransaction: (id) => set({ selectedId: id }),

      clearHistory: () => {
        const { status, active } = get();
        const keep =
          status === 'processing' && active ? get().history.filter((t) => t.id === active.transactionId) : [];
        set({ history: keep, selectedId: null });
      },

      dismissStorageWarning: () => set({ storageWarning: null }),
    }),
    {
      name: 'payment-gateway:transactions',
      version: 1,
      storage: createJSONStorage(() =>
        createSafeStorage((message) => usePaymentStore.setState({ storageWarning: message })),
      ),
      partialize: (state) => ({ history: state.history }),
      merge: (persisted, current) => {
        const saved = (persisted as { history?: unknown } | undefined)?.history;
        const history = Array.isArray(saved) ? saved.filter(isTransaction).map(recoverInterrupted) : [];
        return { ...current, history };
      },
    },
  ),
);