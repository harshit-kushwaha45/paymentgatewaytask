import { cx } from '../utils/cx';

export interface ReceiptRow {
  label: string;
  value: string;
  mono?: boolean;
}

export function Receipt({ rows, className }: { rows: ReceiptRow[]; className?: string }) {
  return (
    <dl className={cx('w-full rounded-xl border border-line bg-surface-muted px-4 py-1 text-left', className)}>
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex flex-col gap-0.5 border-line py-2.5 text-sm not-first:border-t sm:flex-row sm:justify-between sm:gap-4"
        >
          <dt className="shrink-0 text-muted">{row.label}</dt>
          <dd className={cx('m-0 font-semibold break-all sm:text-right', row.mono && 'font-mono text-[0.8125rem]')}>
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}