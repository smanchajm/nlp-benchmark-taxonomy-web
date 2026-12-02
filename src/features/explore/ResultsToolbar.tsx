/**
 * Bar above the results: live count, one removable chip per active
 * filter, "Clear all", and the sort menu. Display only.
 */
import type { SortOrder } from './explore.types';
import type { FilterChip } from './explore-chips';

export const SORT_OPTIONS: readonly { value: SortOrder; label: string }[] = [
  { value: 'year-desc', label: 'Year, newest first' },
  { value: 'year-asc', label: 'Year, oldest first' },
  { value: 'title-asc', label: 'Title, A–Z' },
  { value: 'family', label: 'Family' },
];

export interface ResultsToolbarProps {
  count: number;
  chips: FilterChip[];
  sort: SortOrder;
  onRemoveChip: (chip: FilterChip) => void;
  onClearAll: () => void;
  onSortChange: (sort: SortOrder) => void;
}

export default function ResultsToolbar({
  count,
  chips,
  sort,
  onRemoveChip,
  onClearAll,
  onSortChange,
}: ResultsToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-6 border-b border-cd-rule px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="m-0 text-[15px] text-cd-text-3" aria-live="polite">
          <strong className="text-cd-ink">{count.toLocaleString('en-US')}</strong>{' '}
          {count === 1 ? 'benchmark' : 'benchmarks'}
        </p>
        {chips.length > 0 && (
          <ul aria-label="Active filters" className="m-0 flex list-none flex-wrap gap-2 p-0">
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  onClick={() => onRemoveChip(chip)}
                  aria-label={`Remove filter ${chip.label}`}
                  className="cd-chip"
                >
                  <span>{chip.label}</span>
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={onClearAll} className="cd-link-button min-h-[30px]">
                Clear all
              </button>
            </li>
          </ul>
        )}
      </div>
      <label className="flex items-center gap-2.5 text-sm whitespace-nowrap text-cd-text-3">
        Sort by
        <select
          value={sort}
          onChange={(event) => {
            const next = SORT_OPTIONS.find((option) => option.value === event.target.value);
            if (next !== undefined) onSortChange(next.value);
          }}
          className="h-[38px] px-2.5 text-sm"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
