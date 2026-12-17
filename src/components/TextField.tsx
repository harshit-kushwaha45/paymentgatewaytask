import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../utils/cx';
import { describedBy, inputClass } from '../utils/field';

export function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  if (error) {
    return (
      <p
        id={`${id}-error`}
        className="flex items-baseline gap-1.5 text-[0.8125rem] font-medium text-danger before:size-1.5 before:shrink-0 before:-translate-y-px before:rounded-full before:bg-current"
      >
        {error}
      </p>
    );
  }
  if (!hint) return null;
  return (
    <p id={`${id}-hint`} className="text-[0.8125rem] text-muted">
      {hint}
    </p>
  );
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  adornment?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function TextField({ id, label, error, hint, adornment, className, ref, ...inputProps }: TextFieldProps) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink-soft">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          className={cx(inputClass, adornment ? 'pr-16' : undefined, className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          {...inputProps}
        />
        {adornment && <span className="absolute top-1/2 right-2.5 flex -translate-y-1/2">{adornment}</span>}
      </div>
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}