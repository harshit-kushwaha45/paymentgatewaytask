import type { FailureKind, PaymentPayload } from '../types/payment';
import { FRIENDLY_MESSAGES, NetworkError, describeDecline, isAbortError } from '../utils/errors';
import { processPayment } from './mockGateway';

export const REQUEST_TIMEOUT_MS = 6000;

export type PaymentOutcome =
  | { status: 'success'; authCode: string; processedAt: string }
  | { status: 'failed'; kind: Exclude<FailureKind, 'timeout'>; reason: string; message: string }
  | { status: 'timeout'; kind: 'timeout'; reason: string; message: string }
  | { status: 'cancelled' };

const TIMEOUT_REASON = 'gateway-timeout';

export async function chargeCard(
  payload: PaymentPayload,
  options: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<PaymentOutcome> {
  const { signal, timeoutMs = REQUEST_TIMEOUT_MS } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(TIMEOUT_REASON), timeoutMs);
  const cancel = () => controller.abort('cancelled');
  signal?.addEventListener('abort', cancel);

  try {
    const response = await processPayment(payload, controller.signal);

    if (response.transactionId !== payload.transactionId) {
      return { status: 'failed', kind: 'declined', reason: 'Mismatched response', message: FRIENDLY_MESSAGES.unknown };
    }
    if (response.status === 'success') {
      return { status: 'success', authCode: response.authCode, processedAt: response.processedAt };
    }
    return { status: 'failed', kind: 'declined', reason: response.reason, message: describeDecline(response.reason) };
  } catch (error) {
    if (isAbortError(error) && controller.signal.reason === TIMEOUT_REASON) {
      return {
        status: 'timeout',
        kind: 'timeout',
        reason: 'No response within 6 seconds',
        message: FRIENDLY_MESSAGES.timeout,
      };
    }
    if (isAbortError(error)) return { status: 'cancelled' };
    if (error instanceof NetworkError) {
      return { status: 'failed', kind: 'network', reason: 'Network error', message: FRIENDLY_MESSAGES.network };
    }
    if (import.meta.env.DEV) console.error('Unexpected payment error', error);
    return { status: 'failed', kind: 'declined', reason: 'Unexpected error', message: FRIENDLY_MESSAGES.unknown };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}