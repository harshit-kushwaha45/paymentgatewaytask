import type { HistoryFilter, Transaction } from '../types/payment';

export function countByStatus(history: Transaction[]): Record<HistoryFilter, number> {
  const counts: Record<HistoryFilter, number> = { all: history.length, success: 0, failed: 0, timeout: 0 };
  for (const t of history) {
    if (t.status === 'success' || t.status === 'failed' || t.status === 'timeout') counts[t.status]++;
  }
  return counts;
}

export function filterHistory(history: Transaction[], filter: HistoryFilter, query: string): Transaction[] {
  const q = query.trim().toLowerCase();
  return history.filter((t) => {
    if (filter !== 'all' && t.status !== filter) return false;
    if (!q) return true;
    return t.id.toLowerCase().includes(q) || t.holderName.toLowerCase().includes(q) || t.last4.includes(q);
  });
}