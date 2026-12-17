import { useEffect, useRef, type ReactNode } from 'react';
import { useElapsed } from '../hooks/useElapsed';
import type { ActivePayment } from '../store/paymentStore';
import type { FailureKind, PaymentStatus } from '../types/payment';
import { CARD_LABELS, detectCardType, lastFour } from '../utils/card';
import { formatMoney, parseAmount } from '../utils/currency';
import { cx } from '../utils/cx';
import { FRIENDLY_MESSAGES } from '../utils/errors';
import { AttemptMeter } from './AttemptMeter';
import { Button } from './Button';
import { CopyButton } from './CopyButton';
import { CheckIcon, ClockIcon, CrossIcon, RetryIcon, WifiOffIcon } from './icons';
import { Receipt } from './Receipt';

const SLOW_AFTER_MS = 3500;
const STEPS = ['Encrypting card details', 'Contacting your bank', 'Waiting for approval'];

interface StatusScreenProps {
  status: Exclude<PaymentStatus, 'idle'>;
  payment: ActivePayment;
  failureKind: FailureKind | null;
  message: string | null;
  authCode?: string;
  maxAttempts: number;
  offline: boolean;
  onRetry: () => void;
  onEdit: () => void;
  onNewPayment: () => void;
}

const titleClass = 'scroll-mt-30 text-[1.375rem] font-bold tracking-tight focus:outline-none';

function Processing({ payment, maxAttempts }: { payment: ActivePayment; maxAttempts: number }) {
  const elapsed = useElapsed();
  const slow = elapsed > SLOW_AFTER_MS;
  const step = elapsed < 900 ? 0 : elapsed < 1800 ? 1 : 2;

  return (
    <div className="flex animate-rise flex-col items-center py-6 text-center">
      <div className="mb-5 size-14 animate-spin rounded-full border-3 border-line border-t-ink" aria-hidden="true" />
      <h2 className={titleClass} tabIndex={-1} data-autofocus>
        Processing payment
      </h2>
      <p className="mt-2 max-w-100 text-ink-soft" role="status">
        {slow
          ? 'This is taking longer than usual. Hang on, we are still waiting for your bank.'
          : 'This usually takes a couple of seconds.'}
      </p>
      <ol className="mt-6 grid gap-2.5 text-left text-[0.9375rem]">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={cx(
              'flex items-center gap-2.5 transition-colors before:size-2.5 before:shrink-0 before:rounded-full before:border-2',
              i < step && 'text-ink-soft before:border-success before:bg-success',
              i === step && 'font-semibold text-ink before:animate-pulse-dot before:border-ink',
              i > step && 'text-muted before:border-line-strong',
            )}
          >
            {label}
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm font-semibold text-warning">Please don't refresh or close this page.</p>
      {payment.attempt > 1 && (
        <p className="mt-3 text-[0.8125rem] text-muted">
          Attempt {payment.attempt} of {maxAttempts}
        </p>
      )}
    </div>
  );
}

function Result({
  tone,
  icon,
  children,
}: {
  tone: 'success' | 'failed' | 'timeout';
  icon: ReactNode;
  children: ReactNode;
}) {
  const tones = {
    success: 'bg-success-soft text-success',
    failed: 'bg-danger-soft text-danger',
    timeout: 'bg-warning-soft text-warning',
  };
  return (
    <div className="flex animate-rise flex-col items-center text-center">
      <span className={cx('mb-4.5 grid size-15 animate-pop place-items-center rounded-full', tones[tone])}>{icon}</span>
      {children}
    </div>
  );
}

const actionsClass =
  'mt-6 flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center';

export function StatusScreen(props: StatusScreenProps) {
  const { status, payment, failureKind, message, authCode, maxAttempts, offline, onRetry, onEdit, onNewPayment } =
    props;
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    rootRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [status]);

  const amount = formatMoney(parseAmount(payment.values.amount), payment.values.currency);
  const cardLabel = `${CARD_LABELS[detectCardType(payment.values.cardNumber)]} ending ${lastFour(payment.values.cardNumber)}`;
  const outOfAttempts = payment.attempt >= maxAttempts;
  const attemptsLeft = maxAttempts - payment.attempt;

  let content: ReactNode;

  if (status === 'processing') {
    content = <Processing payment={payment} maxAttempts={maxAttempts} />;
  } else if (status === 'success') {
    content = (
      <Result
        tone="success"
        icon={
          <CheckIcon
            width={28}
            height={28}
            className="[&_path]:animate-draw [&_path]:[stroke-dasharray:24] [&_path]:[stroke-dashoffset:24]"
          />
        }
      >
        <h2 className={titleClass} tabIndex={-1} data-autofocus>
          Payment successful
        </h2>
        <p className="mt-1.5 text-[2rem] font-bold tracking-tight tabular-nums">{amount}</p>
        <p className="mt-2 text-ink-soft">Paid with {cardLabel}.</p>
        <Receipt
          className="mt-6"
          rows={[
            { label: 'Transaction ID', value: payment.transactionId, mono: true },
            ...(authCode ? [{ label: 'Approval code', value: authCode, mono: true }] : []),
            { label: 'Attempts', value: String(payment.attempt) },
          ]}
        />
        <div className={actionsClass}>
          <Button onClick={onNewPayment}>Make another payment</Button>
          <CopyButton value={payment.transactionId} label="Copy transaction ID" />
        </div>
      </Result>
    );
  } else {
    const isTimeout = status === 'timeout';
    const isNetwork = failureKind === 'network';
    const title = outOfAttempts
      ? 'Payment could not be completed'
      : isTimeout
        ? 'The bank took too long to respond'
        : isNetwork
          ? 'Connection problem'
          : 'Payment declined';
    const Icon = isTimeout ? ClockIcon : isNetwork ? WifiOffIcon : CrossIcon;

    content = (
      <Result tone={isTimeout ? 'timeout' : 'failed'} icon={<Icon width={28} height={28} />}>
        <h2 className={titleClass} tabIndex={-1} data-autofocus>
          {title}
        </h2>
        <p className="mt-1.5 text-[2rem] font-bold tracking-tight tabular-nums">{amount}</p>
        <p className="mt-2 max-w-100 text-ink-soft">{outOfAttempts ? FRIENDLY_MESSAGES.exhausted : message}</p>

        <AttemptMeter attempt={payment.attempt} max={maxAttempts} />

        <Receipt
          className="mt-6"
          rows={[
            { label: 'Reference', value: payment.transactionId, mono: true },
            { label: 'Card', value: cardLabel },
          ]}
        />

        <div className={actionsClass}>
          {outOfAttempts ? (
            <Button onClick={onNewPayment}>Start a new payment</Button>
          ) : (
            <>
              <Button onClick={onRetry} disabled={offline}>
                <RetryIcon width={18} height={18} />
                Retry payment
              </Button>
              <Button variant="secondary" onClick={onEdit}>
                Change card details
              </Button>
              <Button variant="link" onClick={onNewPayment}>
                Cancel payment
              </Button>
            </>
          )}
        </div>
        {!outOfAttempts && (
          <p className="mt-3 text-[0.8125rem] text-muted">
            {offline
              ? 'Reconnect to the internet to retry.'
              : `${attemptsLeft} ${attemptsLeft === 1 ? 'attempt' : 'attempts'} left for this transaction.`}
          </p>
        )}
      </Result>
    );
  }

  return (
    <section ref={rootRef} className="grid flex-1 items-center pt-6" aria-busy={status === 'processing'}>
      {content}
    </section>
  );
}