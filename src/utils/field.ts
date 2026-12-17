export const inputClass =
  'h-12 w-full rounded-lg border border-line-strong bg-field px-3.5 text-base text-ink transition-[border-color,box-shadow] placeholder:text-placeholder hover:border-line-hover focus:border-ink focus:shadow-[0_0_0_3px_var(--ring)] focus:outline-none read-only:bg-surface-muted read-only:text-muted aria-invalid:border-danger aria-invalid:focus:shadow-[0_0_0_3px_rgb(194_50_31/0.15)]';

export function describedBy(id: string, error?: string, hint?: unknown) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}