export class NetworkError extends Error {
  constructor(message = 'Network request failed') {
    super(message);
    this.name = 'NetworkError';
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export const FRIENDLY_MESSAGES = {
  network: "We couldn't reach the payment server. Check your internet connection and try again.",
  timeout:
    "The bank didn't respond in time. If any amount was blocked, it will be released automatically. Retrying uses the same reference, so you won't be charged twice.",
  unknown: 'Something went wrong on our side. No money was taken. Please try again.',
  exhausted:
    "We couldn't complete this payment after 3 attempts. No money was taken from your account. Try a different card or come back later.",
} as const;

const DECLINE_HINTS: Record<string, string> = {
  'Insufficient funds': 'Your bank declined the payment because the balance is too low.',
  'Card declined by issuer': 'Your bank declined this payment. Contact your bank or try another card.',
  'Incorrect CVV': "The security code didn't match. Check the code and try again.",
  'Transaction limit exceeded': 'This amount is over your card limit for today.',
  'Suspected fraud': 'Your bank blocked this payment as a precaution. Contact your bank to approve it.',
};

export function describeDecline(reason: string): string {
  return DECLINE_HINTS[reason] ?? 'Your bank declined this payment. Try again or use another card.';
}