import type { AttemptRecord, Transaction } from '../types/payment';

const STATUSES = new Set(['idle', 'processing', 'success', 'failed', 'timeout']);

function isAttempt(value: unknown): value is AttemptRecord {
  if (!value || typeof value !== 'object') return false;
  const a = value as Record<string, unknown>;
  return typeof a.attempt === 'number' && typeof a.status === 'string' && typeof a.at === 'string';
}

export function isTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== 'object') return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.amount === 'number' &&
    (t.currency === 'INR' || t.currency === 'USD') &&
    typeof t.status === 'string' &&
    STATUSES.has(t.status) &&
    typeof t.createdAt === 'string' &&
    Array.isArray(t.attempts) &&
    t.attempts.every(isAttempt)
  );
}

/** A payment that was still processing when the tab closed never got an answer, so treat it as timed out. */
export function recoverInterrupted(transaction: Transaction): Transaction {
  if (transaction.status !== 'processing') return transaction;
  return {
    ...transaction,
    status: 'timeout',
    failureReason: 'Page closed before the bank responded',
  };
}

export function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatRelative(iso: string, now = Date.now()): string {
  const seconds = Math.round((now - new Date(iso).getTime()) / 1000);
  if (seconds < 45) return 'Just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return formatDateTime(iso);
}