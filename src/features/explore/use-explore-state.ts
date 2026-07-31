/**
 * Explore state hook. The URL query string is the single source of truth:
 * the hook subscribes to it (popstate + programmatic writes) and derives
 * the typed filters on every change. `update` writes the URL and notifies —
 * there is no parallel React copy of the state that could drift.
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react';

import type { ExploreFilters } from './explore.types';
import { parseExploreParams, serializeExploreParams } from './explore-url';

const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('popstate', onChange);
  };
}

const getSearch = (): string => window.location.search;
// The island is client:only, but keep SSR snapshots safe anyway.
const getServerSearch = (): string => '';

/** Filter keys whose change sends the user back to the first page. */
const PAGE_RESETTING_KEYS = [
  'familyId',
  'leafId',
  'domainId',
  'langId',
  'disc',
  'query',
  'sort',
] as const;

export function useExploreState(): [ExploreFilters, (patch: Partial<ExploreFilters>) => void] {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const filters = useMemo(() => parseExploreParams(search), [search]);

  const update = useCallback((patch: Partial<ExploreFilters>) => {
    const current = parseExploreParams(window.location.search);
    const resetsPage =
      patch.page === undefined && PAGE_RESETTING_KEYS.some((key) => key in patch);
    const next: ExploreFilters = {
      ...current,
      ...patch,
      page: patch.page ?? (resetsPage ? 0 : current.page),
    };
    const qs = serializeExploreParams(next);
    history.replaceState(null, '', qs === '' ? window.location.pathname : `?${qs}`);
    for (const notify of listeners) notify();
  }, []);

  return [filters, update];
}
