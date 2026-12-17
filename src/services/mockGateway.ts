import type { GatewayResponse, PaymentPayload } from '../types/payment';
import { digitsOnly } from '../utils/card';
import { NetworkError } from '../utils/errors';

type Outcome = 'success' | 'failed' | 'timeout';

const PROCESSING_DELAY_MS = 2000;
const SLOW_RESPONSE_MS = 8000;

const DECLINE_REASONS = [
  'Insufficient funds',
  'Card declined by issuer',
  'Incorrect CVV',
  'Transaction limit exceeded',
  'Suspected fraud',
];

/** Test cards that always give the same outcome, so every screen can be checked on demand. */
export const TEST_CARDS: Record<string, { outcome: Outcome; reason?: string }> = {
  '4000000000000002': { outcome: 'failed', reason: 'Card declined by issuer' },
  '4000000000009995': { outcome: 'failed', reason: 'Insufficient funds' },
  '4000000000007775': { outcome: 'timeout' },
};

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function rollOutcome(): Outcome {
  const roll = Math.random();
  if (roll < 0.6) return 'success';
  if (roll < 0.85) return 'failed';
  return 'timeout';
}

function makeAuthCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function processPayment(payload: PaymentPayload, signal: AbortSignal): Promise<GatewayResponse> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Payment request was aborted', 'AbortError'));
      return;
    }
    if (!navigator.onLine) {
      reject(new NetworkError());
      return;
    }

    const forced = TEST_CARDS[digitsOnly(payload.card.number)];
    const outcome = forced?.outcome ?? rollOutcome();
    const delay = outcome === 'timeout' ? SLOW_RESPONSE_MS : PROCESSING_DELAY_MS + Math.random() * 400 - 200;

    const cleanup = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
      window.removeEventListener('offline', onOffline);
    };

    const onAbort = () => {
      cleanup();
      reject(new DOMException('Payment request was aborted', 'AbortError'));
    };

    const onOffline = () => {
      cleanup();
      reject(new NetworkError('Connection lost while waiting for the gateway'));
    };

    const timer = setTimeout(() => {
      cleanup();
      const processedAt = new Date().toISOString();
      if (outcome === 'failed') {
        resolve({
          status: 'failed',
          transactionId: payload.transactionId,
          reason: forced?.reason ?? pick(DECLINE_REASONS),
          processedAt,
        });
        return;
      }
      resolve({ status: 'success', transactionId: payload.transactionId, authCode: makeAuthCode(), processedAt });
    }, delay);

    signal.addEventListener('abort', onAbort);
    window.addEventListener('offline', onOffline);
  });
}