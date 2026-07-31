/**
 * Pure mapping between the URL query string and the explore state.
 * The URL is the single source of truth; these two functions are the only
 * place where its shape is known.
 */
import type { DiscFilter, ExploreFilters, SortOrder } from './explore.types';

export const DEFAULT_SORT: SortOrder = 'year-desc';

export const DEFAULT_FILTERS: ExploreFilters = {
  familyId: null,
  leafId: null,
  domainId: null,
  langId: null,
  disc: 'all',
  query: '',
  sort: DEFAULT_SORT,
  page: 0,
};

function parseDisc(raw: string | null): DiscFilter {
  return raw === 'yes' || raw === 'no' ? raw : 'all';
}

function parseSort(raw: string | null): SortOrder {
  return raw === 'year-asc' ? raw : DEFAULT_SORT;
}

export function parseExploreParams(search: string): ExploreFilters {
  const params = new URLSearchParams(search);
  const pageRaw = Number.parseInt(params.get('page') ?? '1', 10);
  return {
    familyId: params.get('family'),
    leafId: params.get('leaf'),
    domainId: params.get('domain'),
    langId: params.get('lang'),
    disc: parseDisc(params.get('disc')),
    query: params.get('q') ?? '',
    sort: parseSort(params.get('sort')),
    page: Number.isFinite(pageRaw) && pageRaw >= 1 ? pageRaw - 1 : 0,
  };
}

/** Serialize to a query string without the leading `?`; '' when default. */
export function serializeExploreParams(filters: ExploreFilters): string {
  const params = new URLSearchParams();
  if (filters.familyId !== null) params.set('family', filters.familyId);
  if (filters.leafId !== null) params.set('leaf', filters.leafId);
  if (filters.domainId !== null) params.set('domain', filters.domainId);
  if (filters.langId !== null) params.set('lang', filters.langId);
  if (filters.disc !== 'all') params.set('disc', filters.disc);
  if (filters.query !== '') params.set('q', filters.query);
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort);
  if (filters.page > 0) params.set('page', String(filters.page + 1));
  return params.toString();
}
