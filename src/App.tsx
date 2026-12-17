import { CheckoutPanel } from './components/CheckoutPanel';
import { LockIcon } from './components/icons';
import { Notice } from './components/Notice';
import { ThemeToggle } from './components/ThemeToggle';
import { TransactionHistory } from './components/TransactionHistory';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePaymentStore } from './store/paymentStore';

export default function App() {
  const online = useOnlineStatus();
  const storageWarning = usePaymentStore((s) => s.storageWarning);
  const dismissStorageWarning = usePaymentStore((s) => s.dismissStorageWarning);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#checkout"
        className="absolute -top-12 left-4 z-10 rounded-lg bg-ink px-3.5 py-2 text-on-ink focus:top-3"
      >
        Skip to payment form
      </a>

      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-280 items-center justify-between px-4 py-3.5 sm:px-6">
          <span className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <span
              className="grid size-7.5 place-items-center rounded-lg bg-ink text-[0.95rem] text-bg"
              aria-hidden="true"
            >
              P
            </span>
            Payment Gateway
          </span>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 text-sm font-medium text-muted sm:inline-flex">
              <LockIcon width={16} height={16} />
              Secure checkout
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {(!online || storageWarning) && (
        <div className="mx-auto grid w-full max-w-280 gap-2 px-4 pt-4 sm:px-6">
          {!online && (
            <Notice tone="offline">
              You're offline. You can still fill in the form, but payments are paused until you reconnect.
            </Notice>
          )}
          {storageWarning && (
            <Notice tone="warning" onDismiss={dismissStorageWarning}>
              {storageWarning}
            </Notice>
          )}
        </div>
      )}

      <main className="mx-auto grid w-full max-w-160 flex-1 content-start gap-4 px-2.5 pt-3 pb-8 sm:gap-7 sm:px-6 sm:pt-8 sm:pb-12 lg:max-w-280">
        <CheckoutPanel offline={!online} />
        <TransactionHistory />
      </main>

      <footer className="px-6 pt-5 pb-7 text-center text-[0.8125rem] text-muted">
        <p>Test mode. Payments are simulated and no real card is charged.</p>
      </footer>
    </div>
  );
}