/**
 * Explore island (client:only). Orchestrates: URL-derived state, search
 * index, pure filtering/pagination, and hands plain props to the display
 * components. Data comes exclusively through @/lib/data-access; every
 * aggregate shown is pre-computed at build time.
 */
import { useMemo } from 'react';

import { getBenchmarks, getStats, getTaxonomy } from '@/lib/data-access';

import {
  buildDiscFacets,
  buildDomainFacets,
  buildFamilyFacets,
  buildLanguageFacets,
  buildLeafFacets,
} from './explore-facets';
import { buildLabelIndex, buildRows } from './explore-rows';
import FacetSidebar from './FacetSidebar';
import { filterBenchmarks, paginate, sortBenchmarks } from './filter-benchmarks';
import ResultsTable from './ResultsTable';
import { buildSearchDocs } from './search-docs';
import { useExploreState } from './use-explore-state';
import { useSearchMatches } from './use-search-matches';

const PAGE_SIZE = 25;

export default function ExploreView() {
  const benchmarks = getBenchmarks();
  const taxonomy = getTaxonomy();
  const stats = getStats();

  const [filters, update] = useExploreState();

  // An unknown family id in the URL behaves like no selection (design mock).
  const family = taxonomy.children.find((f) => f.id === filters.familyId);
  const familyId = family?.id ?? null;

  const familyFacets = useMemo(() => buildFamilyFacets(taxonomy), [taxonomy]);
  const leafFacets = useMemo(() => buildLeafFacets(taxonomy, familyId), [taxonomy, familyId]);
  const domainFacets = useMemo(
    () => buildDomainFacets(stats, familyId, filters.domainId),
    [stats, familyId, filters.domainId],
  );
  const languageFacets = useMemo(
    () => buildLanguageFacets(stats, familyId, filters.langId),
    [stats, familyId, filters.langId],
  );
  const discFacets = useMemo(() => buildDiscFacets(stats, familyId), [stats, familyId]);
  const labels = useMemo(() => buildLabelIndex(taxonomy), [taxonomy]);

  const searchDocs = useMemo(
    () => buildSearchDocs(benchmarks, taxonomy, stats.byThematicDomain, stats.byLanguage),
    [benchmarks, taxonomy, stats.byThematicDomain, stats.byLanguage],
  );
  const matches = useSearchMatches(searchDocs, filters.query);
  const filtered = useMemo(
    () =>
      filterBenchmarks(
        benchmarks,
        {
          familyId,
          leafId: filters.leafId,
          domainId: filters.domainId,
          langId: filters.langId,
          disc: filters.disc,
        },
        matches,
      ),
    [benchmarks, familyId, filters.leafId, filters.domainId, filters.langId, filters.disc, matches],
  );
  const sorted = useMemo(() => sortBenchmarks(filtered, filters.sort), [filtered, filters.sort]);
  const page = useMemo(() => paginate(sorted, filters.page, PAGE_SIZE), [sorted, filters.page]);
  const rows = useMemo(
    () => buildRows(page.items, familyId !== null, labels),
    [page.items, familyId, labels],
  );

  const summaryParts = [`${filtered.length.toLocaleString('en-US')} benchmarks`];
  if (filters.leafId !== null) {
    summaryParts.push(`leaf: ${labels.get(filters.leafId) ?? filters.leafId}`);
  }
  if (filters.domainId !== null) {
    const domain = domainFacets.find((facet) => facet.id === filters.domainId);
    summaryParts.push(`domain: ${domain?.label ?? filters.domainId}`);
  }
  if (filters.langId !== null) {
    const language = languageFacets.find((facet) => facet.id === filters.langId);
    summaryParts.push(`language: ${language?.label ?? filters.langId}`);
  }
  if (filters.disc !== 'all') {
    summaryParts.push(filters.disc === 'yes' ? 'findable' : 'not findable');
  }

  return (
    <div className="cd-container pt-9 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-10">
        <h1 className="m-0">{family?.label ?? 'All benchmarks'}</h1>
        <label className="flex h-[52px] max-w-full flex-[0_1_520px] items-center gap-3 border border-cd-ink bg-cd-paper px-4">
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <span className="sr-only">Search benchmarks by title, task or domain</span>
          <input
            type="search"
            value={filters.query}
            onChange={(event) => update({ query: event.target.value })}
            placeholder="Search title, task, domain…"
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-cd-muted"
          />
        </label>
      </div>

      <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[249px_minmax(0,1fr)]">
        <FacetSidebar
          familyFacets={familyFacets}
          leafFacets={leafFacets}
          domainFacets={domainFacets}
          languageFacets={languageFacets}
          discFacets={discFacets}
          totalCount={stats.totalBenchmarks}
          familyId={familyId}
          leafId={filters.leafId}
          domainId={filters.domainId}
          langId={filters.langId}
          disc={filters.disc}
          onSelectFamily={(id) => update({ familyId: id, leafId: null })}
          onSelectLeaf={(id) => update({ leafId: id })}
          onSelectDomain={(id) => update({ domainId: id })}
          onSelectLanguage={(id) => update({ langId: id })}
          onSelectDisc={(disc) => update({ disc })}
        />
        <ResultsTable
          rows={rows}
          summary={summaryParts.join(' · ')}
          colTwoLabel={familyId === null ? 'Family' : 'Sub-task'}
          page={page}
          totalResults={filtered.length}
          sort={filters.sort}
          onToggleSort={() =>
            update({ sort: filters.sort === 'year-desc' ? 'year-asc' : 'year-desc' })
          }
          onPrevPage={() => update({ page: page.pageIndex - 1 })}
          onNextPage={() => update({ page: page.pageIndex + 1 })}
        />
      </div>
    </div>
  );
}
