/**
 * Pure derivation of the removable "active filter" chips shown above the
 * results, and of the state patch that removes one or all of them.
 */
import type { ExploreState, FacetKey } from './explore.types';

export interface FilterChip {
  /** Stable React key. */
  key: string;
  facet: FacetKey | 'query';
  value: string;
  /** e.g. "Family: NLI". */
  label: string;
}

export interface ChipLabels {
  /** Family and sub-task id → label. */
  taxonomy: ReadonlyMap<string, string>;
  languages: ReadonlyMap<string, string>;
  domains: ReadonlyMap<string, string>;
}

const DATASET_LABELS = { findable: 'Findable', missing: 'Not found' } as const;

export function buildFilterChips(state: ExploreState, labels: ChipLabels): FilterChip[] {
  const chip = (facet: FilterChip['facet'], value: string, name: string, shown: string) => ({
    key: `${facet}:${value}`,
    facet,
    value,
    label: `${name}: ${shown}`,
  });
  const query = state.query.trim();
  return [
    ...(query === '' ? [] : [chip('query', state.query, 'Search', `“${query}”`)]),
    ...state.dataset.map((v) => chip('dataset', v, 'Dataset', DATASET_LABELS[v])),
    ...state.families.map((v) => chip('families', v, 'Family', labels.taxonomy.get(v) ?? v)),
    ...state.leaves.map((v) => chip('leaves', v, 'Sub-task', labels.taxonomy.get(v) ?? v)),
    ...state.languages.map((v) => chip('languages', v, 'Language', labels.languages.get(v) ?? v)),
    ...state.domains.map((v) => chip('domains', v, 'Domain', labels.domains.get(v) ?? v)),
    ...state.years.map((v) => chip('years', String(v), 'Year', String(v))),
  ];
}

/** The state patch that removes one chip. */
export function removeChipPatch(state: ExploreState, chip: FilterChip): Partial<ExploreState> {
  switch (chip.facet) {
    case 'query':
      return { query: '' };
    case 'years':
      return { years: state.years.filter((year) => String(year) !== chip.value) };
    case 'dataset':
      return { dataset: state.dataset.filter((value) => value !== chip.value) };
    default:
      return { [chip.facet]: state[chip.facet].filter((value) => value !== chip.value) };
  }
}

/** The state patch that clears every filter and the query (not the sort). */
export const CLEAR_ALL_PATCH: Partial<ExploreState> = {
  query: '',
  families: [],
  leaves: [],
  languages: [],
  domains: [],
  years: [],
  dataset: [],
};

export function hasActiveFilters(state: ExploreState): boolean {
  return (
    state.query.trim() !== '' ||
    [state.families, state.leaves, state.languages, state.domains, state.years, state.dataset].some(
      (values) => values.length > 0,
    )
  );
}
