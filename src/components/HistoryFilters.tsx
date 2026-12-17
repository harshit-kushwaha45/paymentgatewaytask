import type { HistoryFilter } from '../types/payment';
import { cx } from '../utils/cx';

const OPTIONS: { value: HistoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'success', label: 'Successful' },
  { value: 'failed', label: 'Failed' },
  { value: 'timeout', label: 'Timed out' },
];

interface HistoryFiltersProps {
  filter: HistoryFilter;
  counts: Record<HistoryFilter, number>;
  query: string;
  onFilterChange: (filter: HistoryFilter) => void;
  onQueryChange: (query: string) => void;
}

export function HistoryFilters({ filter, counts, query, onFilterChange, onQueryChange }: HistoryFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4.5 pb-4 sm:px-7">
      <fieldset className="m-0 flex w-full gap-1 rounded-[10px] border border-line bg-surface-muted p-1 sm:inline-flex sm:w-auto">
        <legend className="sr-only">Filter by status</legend>
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className={cx(
              'relative inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-1 text-xs font-semibold whitespace-nowrap transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-focus sm:flex-none sm:px-3 sm:text-[0.8125rem]',
              filter === option.value
                ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--line)]'
                : 'text-muted hover:text-ink',
            )}
          >
            <input
              type="radio"
              name="history-filter"
              className="pointer-events-none absolute opacity-0"
              value={option.value}
              checked={filter === option.value}
              onChange={() => onFilterChange(option.value)}
            />
            {option.label}
            <span className="hidden font-semibold tabular-nums opacity-70 sm:inline">{counts[option.value]}</span>
          </label>
        ))}
      </fieldset>
      <label htmlFor="history-search" className="sr-only">
        Search transactions
      </label>
      <input
        id="history-search"
        type="search"
        className="search-icon h-10 w-full rounded-[10px] border border-line-strong bg-field pr-3 pl-9 text-sm placeholder:text-placeholder focus:border-ink focus:shadow-[0_0_0_3px_var(--ring)] focus:outline-none sm:w-70"
        placeholder="Search by ID, name or last 4 digits"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
    </div>
  );
}