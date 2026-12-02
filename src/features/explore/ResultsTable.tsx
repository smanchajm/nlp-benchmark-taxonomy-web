/** Display-only results table; a title opens its row's details. */
import { Fragment } from 'react';

import BenchmarkDetailsRow from './BenchmarkDetailsRow';
import type { BenchmarkDetails, BenchmarkRow, SortOrder } from './explore.types';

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

const ARIA_SORT = { 'year-desc': 'descending', 'year-asc': 'ascending' } as const;

export interface ResultsTableProps {
  rows: BenchmarkRow[];
  sort: SortOrder;
  /** Id of the expanded row, and its details (null when none is open). */
  openId: string | null;
  openDetails: BenchmarkDetails | null;
  onToggle: (id: string) => void;
}

const detailsId = (id: string): string => `details-${id}`;

export default function ResultsTable({
  rows,
  sort,
  openId,
  openDetails,
  onToggle,
}: ResultsTableProps) {
  const yearSort = sort === 'year-desc' || sort === 'year-asc' ? ARIA_SORT[sort] : undefined;
  const titleSort = sort === 'title-asc' ? 'ascending' : undefined;
  const familySort = sort === 'family' ? 'ascending' : undefined;
  return (
    <table className="cd-table">
      <thead>
        <tr>
          <th scope="col" aria-sort={titleSort}>
            Benchmark
          </th>
          <th scope="col" aria-sort={familySort} className="w-[162px]">
            Family
          </th>
          <th scope="col" aria-sort={yearSort} className="cd-num w-20 whitespace-nowrap">
            Year
            {yearSort !== undefined && (
              <span aria-hidden="true"> {yearSort === 'descending' ? '↓' : '↑'}</span>
            )}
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
        {rows.map((row) => {
          const open = row.id === openId && openDetails !== null;
          return (
            <Fragment key={row.id}>
              <tr data-open={open}>
                <td className="cd-title">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={open ? detailsId(row.id) : undefined}
                    onClick={() => onToggle(row.id)}
                    className="flex cursor-pointer items-start gap-2.5 border-0 bg-transparent p-0 text-left text-base leading-[1.45] font-medium text-cd-ink"
                  >
                    <span aria-hidden="true" className="w-3 flex-none text-cd-muted">
                      {open ? '⌄' : '›'}
                    </span>
                    <span>{row.title}</span>
                  </button>
                </td>
                <td>{row.family}</td>
                <td className="cd-num">{row.year}</td>
                <td>{row.venue}</td>
                <td className="whitespace-nowrap">
                  <DatasetCell datasetUrl={row.datasetUrl} title={row.title} />
                </td>
              </tr>
              {open && <BenchmarkDetailsRow id={detailsId(row.id)} details={openDetails} />}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}
