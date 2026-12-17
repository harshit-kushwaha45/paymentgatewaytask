import { cx } from '../utils/cx';

export function AttemptMeter({ attempt, max }: { attempt: number; max: number }) {
  return (
    <div className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-muted px-3 py-1.5 text-[0.8125rem] font-semibold">
      <span>
        Attempt {attempt} of {max}
      </span>
      <span className="inline-flex gap-1" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={cx('size-2 rounded-full', i < attempt ? 'bg-ink' : 'bg-line-strong')} />
        ))}
      </span>
    </div>
  );
}