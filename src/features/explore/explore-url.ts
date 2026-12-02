/**
 * Pure mapping between the URL query string and the explore state.
 * The URL is the single source of truth; these two functions are the only
 * place where its shape is known.
 *
 *   q=…            search query
 *   family=a,b     family ids          leaf=x,y    sub-task ids
 *   lang=eng,fra   languages           domain=…    application domains
 *   year=2024,…    years               dataset=findable|missing (comma list)
 *   sort=…         ordering            n=75        rows loaded
 *   open=<id>      expanded row
 *
 * `disc=yes|no` is still read so links made before the multi-select keep
 * working.
 */
import type { DatasetStatus, ExploreState, SortOrder } from './explore.types';

export const DEFAULT_SORT: SortOrder = 'year-desc';

/** Rows shown before any "Load more". */
export const INITIAL_SHOWN = 25;

/** Rows added by each "Load more". */
export const SHOWN_STEP = 50;

export const DEFAULT_STATE: ExploreState = {
  query: '',
  families: [],
  leaves: [],
  languages: [],
  domains: [],
  years: [],
  dataset: [],
  sort: DEFAULT_SORT,
  shown: INITIAL_SHOWN,
  open: null,
};

const SORTS: readonly SortOrder[] = ['year-desc', 'year-asc', 'title-asc', 'family'];
const DATASET_VALUES: readonly DatasetStatus[] = ['findable', 'missing'];

/** Comma list → unique, non-empty values, in first-seen order. */
function parseList(raw: string | null): string[] {
  if (raw === null) return [];
  return [...new Set(raw.split(',').map((value) => value.trim()).filter((value) => value !== ''))];
}

function parseYears(raw: string | null): number[] {
  return parseList(raw)
    .map((value) => Number(value))
    .filter((year) => Number.isInteger(year));
}

function parseDataset(params: URLSearchParams): DatasetStatus[] {
  const values = parseList(params.get('dataset')).filter((value): value is DatasetStatus =>
    DATASET_VALUES.includes(value as DatasetStatus),
  );
  if (values.length > 0) return values;
  const legacy = params.get('disc');
  if (legacy === 'yes') return ['findable'];
  if (legacy === 'no') return ['missing'];
  return [];
}

function parseSort(raw: string | null): SortOrder {
  return SORTS.find((sort) => sort === raw) ?? DEFAULT_SORT;
}

function parseShown(raw: string | null): number {
  const value = Number(raw);
  return Number.isInteger(value) && value > INITIAL_SHOWN ? value : INITIAL_SHOWN;
}

export function parseExploreParams(search: string): ExploreState {
  const params = new URLSearchParams(search);
  const open = params.get('open');
  return {
    query: params.get('q') ?? '',
    families: parseList(params.get('family')),
    leaves: parseList(params.get('leaf')),
    languages: parseList(params.get('lang')),
    domains: parseList(params.get('domain')),
    years: parseYears(params.get('year')),
    dataset: parseDataset(params),
    sort: parseSort(params.get('sort')),
    shown: parseShown(params.get('n')),
    open: open === null || open === '' ? null : open,
  };
}

/** Serialize to a query string without the leading `?`; '' when default. */
export function serializeExploreParams(state: ExploreState): string {
  const params = new URLSearchParams();
  const list = (key: string, values: readonly (string | number)[]): void => {
    if (values.length > 0) params.set(key, values.join(','));
  };
  if (state.query !== '') params.set('q', state.query);
  list('family', state.families);
  list('leaf', state.leaves);
  list('lang', state.languages);
  list('domain', state.domains);
  list('year', state.years);
  list('dataset', state.dataset);
  if (state.sort !== DEFAULT_SORT) params.set('sort', state.sort);
  if (state.shown > INITIAL_SHOWN) params.set('n', String(state.shown));
  if (state.open !== null) params.set('open', state.open);
  // Commas stay readable in shared links; URLSearchParams would escape them.
  return params.toString().replaceAll('%2C', ',');
}

/** Add the value when absent, remove it when present. */
export function toggleValue<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}
