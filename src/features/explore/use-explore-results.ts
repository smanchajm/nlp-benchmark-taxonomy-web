/**
 * Explore data pipeline as a hook: static facets and labels from the
 * pre-computed data, then search → filter → sort → slice for the current
 * state. Every step is a pure function; this hook only memoizes them.
 */
import { useMemo } from 'react';

import { getBenchmarks, getStats, getTaxonomy } from '@/lib/data-access';

import { buildFilterChips } from './explore-chips';
import { buildBenchmarkDetails } from './explore-details';
import {
  buildDatasetFacets,
  buildFamilyFacets,
  buildLabelledFacets,
  buildParentIndex,
  buildYearFacets,
} from './explore-facets';
import { buildLabelIndex, buildRows } from './explore-rows';
import type { ExploreState } from './explore.types';
import { SHOWN_STEP } from './explore-url';
import { filterBenchmarks, nextLoadCount, sortBenchmarks, takeShown } from './filter-benchmarks';
import { buildSearchDocs } from './search-docs';
import { useSearchMatches } from './use-search-matches';

const labelMap = (facets: readonly { id: string; label: string }[]): ReadonlyMap<string, string> =>
  new Map(facets.map((facet) => [facet.id, facet.label]));

export function useExploreResults(state: ExploreState) {
  const benchmarks = getBenchmarks();
  const taxonomy = getTaxonomy();
  const stats = getStats();

  const facets = useMemo(
    () => ({
      dataset: buildDatasetFacets(stats),
      families: buildFamilyFacets(taxonomy),
      languages: buildLabelledFacets(stats.byLanguage),
      domains: buildLabelledFacets(stats.byThematicDomain),
      years: buildYearFacets(stats),
    }),
    [stats, taxonomy],
  );
  const labels = useMemo(
    () => ({
      taxonomy: buildLabelIndex(taxonomy),
      languages: labelMap(stats.byLanguage),
      domains: labelMap(stats.byThematicDomain),
    }),
    [stats, taxonomy],
  );
  const parentOf = useMemo(() => buildParentIndex(taxonomy), [taxonomy]);

  const searchDocs = useMemo(
    () => buildSearchDocs(benchmarks, taxonomy, stats.byThematicDomain, stats.byLanguage),
    [benchmarks, taxonomy, stats.byThematicDomain, stats.byLanguage],
  );
  const matches = useSearchMatches(searchDocs, state.query);

  const { families, leaves, languages, domains, years, dataset } = state;
  const filtered = useMemo(
    () =>
      filterBenchmarks(
        benchmarks,
        { families, leaves, languages, domains, years, dataset },
        parentOf,
        matches,
      ),
    [benchmarks, families, leaves, languages, domains, years, dataset, parentOf, matches],
  );
  const sorted = useMemo(
    () => sortBenchmarks(filtered, state.sort, labels.taxonomy),
    [filtered, state.sort, labels.taxonomy],
  );
  const visible = useMemo(() => takeShown(sorted, state.shown), [sorted, state.shown]);
  const rows = useMemo(() => buildRows(visible, labels.taxonomy), [visible, labels.taxonomy]);
  const chips = useMemo(() => buildFilterChips(state, labels), [state, labels]);
  const openBenchmark = visible.find((b) => b.id === state.open);
  const openDetails = useMemo(
    () =>
      openBenchmark === undefined
        ? null
        : buildBenchmarkDetails(openBenchmark, labels, stats.source.linksCheckedOn),
    [openBenchmark, labels, stats.source.linksCheckedOn],
  );

  return {
    facets,
    chips,
    rows,
    openDetails,
    total: filtered.length,
    shown: visible.length,
    nextCount: nextLoadCount(filtered.length, visible.length, SHOWN_STEP),
  };
}
