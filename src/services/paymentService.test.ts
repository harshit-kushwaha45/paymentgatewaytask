import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PaymentPayload } from '../types/payment';
import { chargeCard } from './paymentService';

const payload = (cardNumber: string): PaymentPayload => ({
  transactionId: 'txn-1',
  attempt: 1,
  amount: 100,
  currency: 'INR',
  card: { number: cardNumber, holderName: 'Test User', expiry: '08/28', cvv: '123' },
});

describe('chargeCard', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('returns success when the gateway approves', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const result = chargeCard(payload('4242424242424242'));
    await vi.advanceTimersByTimeAsync(2500);
    await expect(result).resolves.toMatchObject({ status: 'success' });
  });

  it('maps a decline to a friendly message', async () => {
    const result = chargeCard(payload('4000000000009995'));
    await vi.advanceTimersByTimeAsync(2500);
    await expect(result).resolves.toMatchObject({
      status: 'failed',
      kind: 'declined',
      reason: 'Insufficient funds',
    });
  });

  it('aborts after 6 seconds and reports a timeout', async () => {
    const result = chargeCard(payload('4000000000007775'));
    await vi.advanceTimersByTimeAsync(6000);
    await expect(result).resolves.toMatchObject({ status: 'timeout' });
  });

  it('treats an offline browser as a network error, not a decline', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await expect(chargeCard(payload('4242424242424242'))).resolves.toMatchObject({ status: 'failed', kind: 'network' });
  });

  it('reports cancellation when the caller aborts', async () => {
    const controller = new AbortController();
    const result = chargeCard(payload('4242424242424242'), { signal: controller.signal });
    controller.abort();
    await expect(result).resolves.toEqual({ status: 'cancelled' });
  });
});