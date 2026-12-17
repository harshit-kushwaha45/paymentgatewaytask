import type { ReactNode } from 'react';
import { cx } from '../utils/cx';
import { CrossIcon, InfoIcon, WifiOffIcon } from './icons';

interface NoticeProps {
  tone: 'offline' | 'warning';
  children: ReactNode;
  onDismiss?: () => void;
}

export function Notice({ tone, children, onDismiss }: NoticeProps) {
  const Icon = tone === 'offline' ? WifiOffIcon : InfoIcon;
  return (
    <div
      role="status"
      className={cx(
        'flex animate-rise items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium',
        tone === 'offline' ? 'bg-ink text-on-ink' : 'bg-warning-soft text-warning-ink',
      )}
    >
      <Icon width={18} height={18} className="shrink-0" />
      <p className="flex-1">{children}</p>
      {onDismiss && (
        <button
          type="button"
          className="grid size-8 place-items-center rounded-lg hover:bg-hover"
          onClick={onDismiss}
          aria-label="Dismiss"
        >
          <CrossIcon width={16} height={16} />
        </button>
      )}
    </div>
  );
}