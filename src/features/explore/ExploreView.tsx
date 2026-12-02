/**
 * Explore island (client:only). Composition only: state comes from the
 * URL (useExploreState), results from the pure pipeline
 * (useExploreResults); the display components receive plain props.
 */
import { useRef } from 'react';

import { CLEAR_ALL_PATCH, hasActiveFilters, removeChipPatch } from './explore-chips';
import { SHOWN_STEP, toggleValue } from './explore-url';
import FacetSidebar from './FacetSidebar';
import ResultsFooter from './ResultsFooter';
import ResultsTable from './ResultsTable';
import ResultsToolbar from './ResultsToolbar';
import { useExploreResults } from './use-explore-results';
import { useExploreState } from './use-explore-state';
import { useSlashShortcut } from './use-slash-shortcut';

export default function ExploreView() {
  const [state, update] = useExploreState();
  const results = useExploreResults(state);
  const searchRef = useRef<HTMLInputElement>(null);
  useSlashShortcut(searchRef);

  return (
    <div className="cd-container pt-9 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-10">
        <h1 className="m-0">All benchmarks</h1>
        <label className="flex h-[52px] max-w-full flex-[0_1_520px] items-center gap-3 border border-cd-ink bg-cd-paper px-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cd-accent">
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
            ref={searchRef}
            type="search"
            value={state.query}
            onChange={(event) => update({ query: event.target.value })}
            placeholder="Search title, task, domain…"
            aria-keyshortcuts="/"
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-cd-muted"
          />
          <kbd
            aria-hidden="true"
            className="border border-[#cfcfcf] px-1.5 font-sans text-[13px] leading-5 text-cd-muted"
          >
            /
          </kbd>
        </label>
      </div>

      <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[249px_minmax(0,1fr)]">
        <FacetSidebar
          datasetFacets={results.facets.dataset}
          familyFacets={results.facets.families}
          languageFacets={results.facets.languages}
          domainFacets={results.facets.domains}
          yearFacets={results.facets.years}
          dataset={state.dataset}
          families={state.families}
          leaves={state.leaves}
          languages={state.languages}
          domains={state.domains}
          years={state.years}
          onToggleDataset={(value) => update({ dataset: toggleValue(state.dataset, value) })}
          onToggleFamily={(id) => update({ families: toggleValue(state.families, id) })}
          onToggleLeaf={(id) => update({ leaves: toggleValue(state.leaves, id) })}
          onToggleLanguage={(id) => update({ languages: toggleValue(state.languages, id) })}
          onToggleDomain={(id) => update({ domains: toggleValue(state.domains, id) })}
          onToggleYear={(year) => update({ years: toggleValue(state.years, year) })}
        />

        <section aria-label="Results" className="cd-zone min-w-0">
          <ResultsToolbar
            count={results.total}
            chips={results.chips}
            sort={state.sort}
            onRemoveChip={(chip) => update(removeChipPatch(state, chip))}
            onClearAll={() => update(CLEAR_ALL_PATCH)}
            onSortChange={(sort) => update({ sort })}
          />
          {results.total > 0 && (
            <ResultsTable
              rows={results.rows}
              sort={state.sort}
              openId={state.open}
              openDetails={results.openDetails}
              onToggle={(id) => update({ open: state.open === id ? null : id })}
            />
          )}
          <ResultsFooter
            shown={results.shown}
            total={results.total}
            nextCount={results.nextCount}
            canClear={hasActiveFilters(state)}
            onLoadMore={() => update({ shown: results.shown + SHOWN_STEP })}
            onClearAll={() => update(CLEAR_ALL_PATCH)}
          />
        </section>
      </div>
    </div>
  );
}
