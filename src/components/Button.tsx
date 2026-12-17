import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../utils/cx';

type Variant = 'primary' | 'secondary' | 'danger' | 'link';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-on-ink hover:bg-ink-hover disabled:bg-disabled disabled:text-disabled-ink',
  secondary: 'border border-line-strong bg-field text-ink hover:border-ink',
  danger: 'bg-danger text-white hover:brightness-90',
  link: 'h-auto px-0.5 py-1 text-sm text-ink-soft underline decoration-line-strong underline-offset-4 hover:decoration-current',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 font-semibold transition-colors',
        variant !== 'link' && 'h-11.5 rounded-lg px-4.5 text-[0.9375rem]',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}