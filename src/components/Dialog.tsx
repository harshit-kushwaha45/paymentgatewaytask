import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { CrossIcon } from './icons';

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: 'sm' | 'md';
}

export function Dialog({ open, title, onClose, children, size = 'md' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => {
      returnFocus.current?.focus();
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      className={cx(
        'm-auto max-h-[calc(100vh-48px)] rounded-[20px] bg-surface p-0 text-ink shadow-[0_24px_60px_-20px_rgb(10_12_20/0.45)] backdrop:bg-[rgb(21_23_28/0.4)] backdrop:backdrop-blur-[2px] open:animate-rise',
        size === 'sm' ? 'w-[min(400px,calc(100vw-24px))]' : 'w-[min(480px,calc(100vw-24px))]',
      )}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      {open && (
        <div className="p-5.5">
          <header className="mb-2 flex items-center justify-between">
            <h2 id="dialog-title" className="text-lg font-bold">
              {title}
            </h2>
            <button
              type="button"
              className="grid size-8 place-items-center rounded-lg text-muted hover:bg-hover hover:text-ink"
              onClick={() => ref.current?.close()}
              aria-label="Close"
            >
              <CrossIcon width={18} height={18} />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}