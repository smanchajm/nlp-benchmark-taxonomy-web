/** Display-only results table. */
import type { BenchmarkRow, SortOrder } from './explore.types';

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
}

export default function ResultsTable({ rows, sort }: ResultsTableProps) {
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
        {rows.map((row) => (
          <tr key={row.id}>
            <td className="cd-title">{row.title}</td>
            <td>{row.family}</td>
            <td className="cd-num">{row.year}</td>
            <td>{row.venue}</td>
            <td className="whitespace-nowrap">
              <DatasetCell datasetUrl={row.datasetUrl} title={row.title} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
