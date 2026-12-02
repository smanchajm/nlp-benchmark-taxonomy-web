/**
 * Pure filtering, ordering and slicing over the benchmark list. Filtering
 * only — every aggregate shown in the UI (facet counts, rates) comes
 * precomputed from stats.json / taxonomy.json.
 */
import { findableDatasetUrl } from '@/lib/discoverability';
import type { Benchmark } from '@/lib/types';

import type { DatasetStatus, ExploreState, SortOrder } from './explore.types';

export type FilterCriteria = Pick<
  ExploreState,
  'families' | 'leaves' | 'languages' | 'domains' | 'years' | 'dataset'
>;

/**
 * Taxonomy predicate. A selected sub-task narrows its own family: with
 * "NLI" and "Classical NLI" checked, only Classical NLI is kept, while
 * another checked family stays whole. A sub-task whose family is not
 * checked adds just that sub-task. Nothing selected keeps everything.
 */
export function taxonomyPredicate(
  families: readonly string[],
  leaves: readonly string[],
  parentOf: ReadonlyMap<string, string>,
): (benchmark: Pick<Benchmark, 'familyId' | 'leafId'>) => boolean {
  if (families.length === 0 && leaves.length === 0) return () => true;
  const leafSet = new Set(leaves);
  const narrowed = new Set(leaves.map((leaf) => parentOf.get(leaf)));
  const wholeFamilies = new Set(families.filter((family) => !narrowed.has(family)));
  return (b) => wholeFamilies.has(b.familyId) || leafSet.has(b.leafId);
}

function datasetStatus(benchmark: Benchmark): DatasetStatus {
  return findableDatasetUrl(benchmark) === null ? 'missing' : 'findable';
}

/**
 * Apply the active filters: values OR within a facet, facets AND together.
 * `queryMatches` is the id set produced by the search index for the
 * current query, or null when there is no query.
 */
export function filterBenchmarks(
  benchmarks: readonly Benchmark[],
  criteria: FilterCriteria,
  parentOf: ReadonlyMap<string, string>,
  queryMatches: ReadonlySet<string> | null,
): Benchmark[] {
  const inTaxonomy = taxonomyPredicate(criteria.families, criteria.leaves, parentOf);
  const any = <T>(selected: readonly T[], test: (value: T) => boolean): boolean =>
    selected.length === 0 || selected.some(test);
  return benchmarks.filter(
    (b) =>
      inTaxonomy(b) &&
      any(criteria.languages, (lang) => b.languages.includes(lang)) &&
      any(criteria.domains, (domain) => b.thematicDomain === domain) &&
      any(criteria.years, (year) => b.year === year) &&
      any(criteria.dataset, (status) => datasetStatus(b) === status) &&
      (queryMatches === null || queryMatches.has(b.id)),
  );
}

const byTitle = (a: Benchmark, b: Benchmark): number => a.title.localeCompare(b.title, 'en');

/**
 * Order the list. Ties are broken by title (then id) so the listing is
 * stable and reproducible across renders, and never depends on the order
 * the source file happened to be written in. `familyLabels` is only read
 * by the "family" ordering.
 */
export function sortBenchmarks(
  benchmarks: readonly Benchmark[],
  order: SortOrder,
  familyLabels: ReadonlyMap<string, string>,
): Benchmark[] {
  const label = (b: Benchmark): string => familyLabels.get(b.familyId) ?? b.familyId;
  const compare = (a: Benchmark, b: Benchmark): number => {
    switch (order) {
      case 'year-asc':
        return a.year - b.year || byTitle(a, b);
      case 'title-asc':
        return byTitle(a, b);
      case 'family':
        return label(a).localeCompare(label(b), 'en') || b.year - a.year || byTitle(a, b);
      case 'year-desc':
        return b.year - a.year || byTitle(a, b);
    }
  };
  return [...benchmarks].sort((a, b) => compare(a, b) || a.id.localeCompare(b.id));
}

/** The first `shown` items, never fewer than zero or more than exist. */
export function takeShown<T>(items: readonly T[], shown: number): T[] {
  return items.slice(0, Math.max(0, shown));
}

/** Size of the next "Load more" step: the step, or what is left if less. */
export function nextLoadCount(total: number, shown: number, step: number): number {
  return Math.max(0, Math.min(step, total - shown));
}
