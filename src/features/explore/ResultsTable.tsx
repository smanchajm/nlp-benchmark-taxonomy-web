/** Display-only results table with pagination controls. */
import type { BenchmarkRow, SortOrder } from './explore.types';
import type { PageSlice } from './filter-benchmarks';

/**
 * A findable benchmark links straight to its dataset; an unfindable one is
 * inert text, never a link that goes nowhere. Status is carried by text
 * and sign, never by colour alone.
 */
function DatasetCell({ datasetUrl, title }: { datasetUrl: string | null; title: string }) {
  if (datasetUrl === null) {
    return <span className="cd-status-missing">Not found</span>;
  }
  return (
    <a
      href={datasetUrl}
      target="_blank"
      rel="noopener"
      aria-label={`Dataset for ${title} (opens in a new tab)`}
      className="cd-badge"
    >
      Dataset <span aria-hidden="true">↗</span>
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
      className="cd-button cd-button--outline min-h-10 text-sm disabled:cursor-default disabled:opacity-40"
    >
      {label}
    </button>
  );
}

export interface ResultsTableProps {
  rows: BenchmarkRow[];
  summary: string;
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
  summary,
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
    <section aria-label="Results" className="cd-zone min-w-0">
      <div className="border-b border-cd-rule px-4 py-3 text-[15px] text-cd-text-3">{summary}</div>

      <table className="cd-table">
        <thead>
          <tr>
            <th scope="col">Benchmark</th>
            <th scope="col" className="w-[162px]">
              {colTwoLabel}
            </th>
            <th
              scope="col"
              className="cd-num w-20"
              aria-sort={newestFirst ? 'descending' : 'ascending'}
            >
              <button
                type="button"
                onClick={onToggleSort}
                aria-label={`Year, sorted ${newestFirst ? 'newest' : 'oldest'} first. Reverse the order`}
                className="font-bold whitespace-nowrap text-cd-ink"
              >
                Year <span aria-hidden="true">{newestFirst ? '↓' : '↑'}</span>
              </button>
            </th>
            <th scope="col" className="w-[108px]">
              Venue
            </th>
            <th scope="col" className="w-[136px]">
              Dataset
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="cd-title">{row.title}</td>
              <td>{row.colTwo}</td>
              <td className="cd-num">{row.year}</td>
              <td>{row.venue}</td>
              <td className="whitespace-nowrap">
                <DatasetCell datasetUrl={row.datasetUrl} title={row.title} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {rows.length === 0 && (
        <p className="m-0 px-4 py-12 text-center text-[15px] text-cd-muted">
          No benchmark matches these filters.
        </p>
      )}

      <div className="flex items-center justify-between px-4 py-6">
        <span className="text-sm text-cd-text-3">
          {totalResults === 0
            ? 'No results'
            : `${page.from}–${page.to} of ${totalResults.toLocaleString('en-US')}`}
        </span>
        <div className="flex gap-2">
          <PagerButton label="← Previous" enabled={page.pageIndex > 0} onClick={onPrevPage} />
          <PagerButton
            label="Next →"
            enabled={page.pageIndex < page.pageCount - 1}
            onClick={onNextPage}
          />
        </div>
      </div>
    </section>
  );
}
