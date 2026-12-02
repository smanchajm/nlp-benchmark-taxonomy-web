/**
 * Explore state hook. The URL query string is the single source of truth:
 * the hook subscribes to it (popstate + programmatic writes) and derives
 * the typed state on every change. `update` writes the URL and notifies —
 * there is no parallel React copy of the state that could drift.
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react';

import type { ExploreState } from './explore.types';
import { INITIAL_SHOWN, parseExploreParams, serializeExploreParams } from './explore-url';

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

/** Keys whose change starts the list over from the first rows. */
const RESETTING_KEYS = [
  'query',
  'families',
  'leaves',
  'languages',
  'domains',
  'years',
  'dataset',
  'sort',
] as const;

export type ExploreUpdate = (patch: Partial<ExploreState>) => void;

export function useExploreState(): [ExploreState, ExploreUpdate] {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const state = useMemo(() => parseExploreParams(search), [search]);

  const update = useCallback<ExploreUpdate>((patch) => {
    const current = parseExploreParams(window.location.search);
    const resets = patch.shown === undefined && RESETTING_KEYS.some((key) => key in patch);
    const next: ExploreState = {
      ...current,
      ...patch,
      shown: patch.shown ?? (resets ? INITIAL_SHOWN : current.shown),
    };
    const qs = serializeExploreParams(next);
    history.replaceState(null, '', qs === '' ? window.location.pathname : `?${qs}`);
    for (const notify of listeners) notify();
  }, []);

  return [state, update];
}
