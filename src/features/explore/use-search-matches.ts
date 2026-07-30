/**
 * MiniSearch over the text a reader would search by: the paper title, the
 * English paraphrases of the task and domain, and the French taxonomy
 * labels and descriptions (see search-docs.ts). The index is rebuilt only
 * when the documents change; the hook returns the set of matching ids for
 * the current query, or null when there is no query (no text constraint).
 */
import MiniSearch from 'minisearch';
import { useMemo } from 'react';

import type { SearchDoc } from './search-docs';
import { normalizeSearchTerm } from './search-term';

const FIELDS = ['title', 'task', 'domain', 'taxonomy'] as const;

/** Title matches outrank task/taxonomy matches, which outrank domain ones. */
const FIELD_BOOSTS = { title: 4, task: 2, taxonomy: 2, domain: 1 };

export function useSearchMatches(
  docs: readonly SearchDoc[],
  query: string,
): ReadonlySet<string> | null {
  const index = useMemo(() => {
    const search = new MiniSearch<SearchDoc>({
      idField: 'id',
      fields: [...FIELDS],
      // Applied at index and query time alike, so accents never matter.
      processTerm: normalizeSearchTerm,
      searchOptions: { prefix: true, fuzzy: 0.1, boost: FIELD_BOOSTS, combineWith: 'AND' },
    });
    search.addAll([...docs]);
    return search;
  }, [docs]);

  return useMemo(() => {
    const trimmed = query.trim();
    if (trimmed === '') return null;
    return new Set(index.search(trimmed).map((result) => String(result.id)));
  }, [index, query]);
}
