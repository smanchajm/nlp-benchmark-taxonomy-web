/** Display-only results table with pagination controls. */
import { INK_ON_DARK, INK_ON_LIGHT, rateToColor } from '@/lib/discoverability';

import type { BenchmarkRow, SortOrder } from './explore.types';
import type { PageSlice } from './filter-benchmarks';

const GRID = 'grid grid-cols-[2.2fr_1.8fr_0.8fr_1fr_1.2fr] gap-4 px-5';

const PILL = 'numeric justify-self-start rounded-full px-3 py-0.5 text-[12px] font-medium';

/**
 * A findable benchmark links straight to its dataset; an unfindable one is
 * inert text, never a link that goes nowhere. Colours come from the shared
 * discoverability ramp, so the pill matches the home mosaic and legend.
 */
function DatasetCell({ datasetUrl, title }: { datasetUrl: string | null; title: string }) {
  if (datasetUrl === null) {
    return (
      <span
        className={`${PILL} inline-block`}
        style={{ background: rateToColor(0), color: INK_ON_DARK }}
      >
        not findable
      </span>
    );
  }
  return (
    <a
      href={datasetUrl}
      target="_blank"
      rel="noopener"
      aria-label={`Open the dataset for ${title}`}
      className={`${PILL} inline-flex items-center gap-1 transition-opacity hover:opacity-80`}
      style={{ background: rateToColor(1), color: INK_ON_LIGHT }}
    >
      dataset <span aria-hidden="true">↗</span>
    </a>
  );
}

function PagerButton({
  label,
  enabled,
  onClick,
}: {
  label: string;
  enabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={onClick}
      className={`rounded-lg border border-border bg-card px-3.5 py-1.5 text-[13px] font-medium shadow-xs transition-colors ${
        enabled ? 'text-foreground hover:bg-accent' : 'cursor-default text-muted-foreground/50'
      }`}
    >
      {label}
    </button>
  );
}

export interface ResultsTableProps {
  rows: BenchmarkRow[];
  colTwoLabel: string;
  page: PageSlice<unknown>;
  totalResults: number;
  sort: SortOrder;
  onToggleSort: () => void;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export default function ResultsTable({
  rows,
  colTwoLabel,
  page,
  totalResults,
  sort,
  onToggleSort,
  onPrevPage,
  onNextPage,
}: ResultsTableProps) {
  const newestFirst = sort === 'year-desc';
  return (
    <main className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div
        className={`${GRID} border-b border-border bg-muted py-3 text-[12.5px] font-semibold text-muted-foreground`}
      >
        <span>benchmark</span>
        <span>{colTwoLabel}</span>
        <button
          type="button"
          onClick={onToggleSort}
          aria-label={`Sort by year, ${newestFirst ? 'oldest' : 'newest'} first`}
          className="flex items-center gap-1 justify-self-start font-semibold text-foreground transition-colors hover:text-brand"
        >
          year <span aria-hidden="true">{newestFirst ? '↓' : '↑'}</span>
        </button>
        <span>venue</span>
        <span>dataset</span>
      </div>

      {rows.map((row) => (
        <div
          key={row.id}
          className={`${GRID} items-center border-b border-border/50 py-3 text-sm`}
        >
          <span className="font-semibold">{row.title}</span>
          <span className="truncate text-muted-foreground">{row.colTwo}</span>
          <span className="numeric text-muted-foreground">{row.year}</span>
          <span className="text-muted-foreground">{row.venue}</span>
          <DatasetCell datasetUrl={row.datasetUrl} title={row.title} />
        </div>
      ))}

      {rows.length === 0 && (
        <div className="px-5 py-12 text-center text-sm text-muted-foreground">
          No benchmark matches these filters.
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border bg-muted px-5 py-3">
        <span className="numeric text-[13px] text-muted-foreground">
          {totalResults === 0
            ? 'no results'
            : `${page.from}–${page.to} of ${totalResults.toLocaleString('en-US')}`}
        </span>
        <div className="flex gap-2">
          <PagerButton label="← previous" enabled={page.pageIndex > 0} onClick={onPrevPage} />
          <PagerButton
            label="next →"
            enabled={page.pageIndex < page.pageCount - 1}
            onClick={onNextPage}
          />
        </div>
      </div>
    </main>
  );
}
