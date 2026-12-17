import { beforeEach, describe, expect, it } from 'vitest';
import type { PaymentFormValues } from '../types/payment';
import { MAX_ATTEMPTS, usePaymentStore } from './paymentStore';

const values: PaymentFormValues = {
  holderName: 'Test User',
  cardNumber: '4000 0000 0000 0002',
  expiry: '08/28',
  cvv: '123',
  amount: '499',
  currency: 'INR',
};

const decline = { status: 'failed', kind: 'declined', reason: 'Card declined by issuer', message: 'Declined' } as const;

describe('payment store', () => {
  beforeEach(() => {
    usePaymentStore.setState({ status: 'idle', active: null, history: [], message: null, failureKind: null });
  });

  it('reuses the transaction id on retry and keeps one history entry', () => {
    const { beginAttempt, resolveAttempt } = usePaymentStore.getState();
    const first = beginAttempt(values)!;
    resolveAttempt(first.transactionId, decline);
    const second = usePaymentStore.getState().beginAttempt(values)!;

    expect(second.transactionId).toBe(first.transactionId);
    expect(second.attempt).toBe(2);
    expect(usePaymentStore.getState().history).toHaveLength(1);
  });

  it('ignores a second submit while processing', () => {
    const { beginAttempt } = usePaymentStore.getState();
    expect(beginAttempt(values)).not.toBeNull();
    expect(usePaymentStore.getState().beginAttempt(values)).toBeNull();
  });

  it(`stops after ${MAX_ATTEMPTS} attempts`, () => {
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const payload = usePaymentStore.getState().beginAttempt(values)!;
      usePaymentStore.getState().resolveAttempt(payload.transactionId, decline);
    }
    expect(usePaymentStore.getState().beginAttempt(values)).toBeNull();
    expect(usePaymentStore.getState().history[0].attempts).toHaveLength(MAX_ATTEMPTS);
  });

  it('locks the amount for retries of the same transaction', () => {
    const first = usePaymentStore.getState().beginAttempt(values)!;
    usePaymentStore.getState().resolveAttempt(first.transactionId, decline);
    const retry = usePaymentStore.getState().beginAttempt({ ...values, amount: '1' })!;
    expect(retry.amount).toBe(499);
  });

  it('starts a fresh id after a new payment', () => {
    const first = usePaymentStore.getState().beginAttempt(values)!;
    usePaymentStore
      .getState()
      .resolveAttempt(first.transactionId, { status: 'success', authCode: 'X1', processedAt: '' });
    usePaymentStore.getState().startNewPayment();
    const next = usePaymentStore.getState().beginAttempt(values)!;
    expect(next.transactionId).not.toBe(first.transactionId);
    expect(usePaymentStore.getState().history).toHaveLength(2);
  });
});