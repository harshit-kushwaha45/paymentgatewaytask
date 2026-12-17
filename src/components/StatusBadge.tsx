import type { PaymentStatus } from '../types/payment';
import { cx } from '../utils/cx';

const LABELS: Record<PaymentStatus, string> = {
  idle: 'Not started',
  processing: 'Processing',
  success: 'Successful',
  failed: 'Failed',
  timeout: 'Timed out',
};

const TONES: Record<PaymentStatus, string> = {
  idle: 'bg-surface-muted text-muted',
  processing: 'bg-info-soft text-focus before:animate-pulse-dot',
  success: 'bg-success-soft text-success',
  failed: 'bg-danger-soft text-danger',
  timeout: 'bg-warning-soft text-warning',
};

export function StatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap before:size-1.5 before:rounded-full before:bg-current',
        TONES[status],
      )}
    >
      {LABELS[status]}
    </span>
  );
}