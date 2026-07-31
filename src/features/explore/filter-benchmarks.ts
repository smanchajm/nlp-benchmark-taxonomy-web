/**
 * Pure filtering and pagination over the benchmark list. Filtering only —
 * every aggregate shown in the UI (facet counts, rates) comes precomputed
 * from stats.json / taxonomy.json.
 */
import type { Benchmark } from '@/lib/types';

import type { ExploreFilters, SortOrder } from './explore.types';

/**
 * Apply the active filters. `queryMatches` is the id set produced by the
 * search index for the current query, or null when there is no query.
 */
export function filterBenchmarks(
  benchmarks: readonly Benchmark[],
  filters: Pick<ExploreFilters, 'familyId' | 'leafId' | 'domainId' | 'langId' | 'disc'>,
  queryMatches: ReadonlySet<string> | null,
): Benchmark[] {
  return benchmarks.filter(
    (b) =>
      (filters.familyId === null || b.familyId === filters.familyId) &&
      (filters.leafId === null || b.leafId === filters.leafId) &&
      (filters.domainId === null || b.thematicDomain === filters.domainId) &&
      (filters.langId === null || b.languages.includes(filters.langId)) &&
      (filters.disc === 'all' || (filters.disc === 'yes') === (b.datasetUrl !== null)) &&
      (queryMatches === null || queryMatches.has(b.id)),
  );
}

/**
 * Order by publication year. Benchmarks sharing a year are ordered by
 * title so the listing is stable and reproducible across renders, and
 * never depends on the order the source file happened to be written in.
 */
export function sortBenchmarks(benchmarks: readonly Benchmark[], order: SortOrder): Benchmark[] {
  const direction = order === 'year-asc' ? 1 : -1;
  return [...benchmarks].sort(
    (a, b) => direction * (a.year - b.year) || a.title.localeCompare(b.title, 'en'),
  );
}

export interface PageSlice<T> {
  items: T[];
  /** Clamped to the available range. */
  pageIndex: number;
  pageCount: number;
  /** 1-based bounds of the slice, 0/0 when empty. */
  from: number;
  to: number;
}

export function paginate<T>(items: readonly T[], pageIndex: number, pageSize: number): PageSlice<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const clamped = Math.min(Math.max(0, pageIndex), pageCount - 1);
  const start = clamped * pageSize;
  const slice = items.slice(start, start + pageSize);
  return {
    items: slice,
    pageIndex: clamped,
    pageCount,
    from: items.length === 0 ? 0 : start + 1,
    to: items.length === 0 ? 0 : start + slice.length,
  };
}
